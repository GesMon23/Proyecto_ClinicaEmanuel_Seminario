#!/usr/bin/env bash
# Respaldo diario de la base y de las fotos de pacientes (servidor con docker compose).
#
#   1. pg_dump de la base (formato custom) y validación con pg_restore --list antes de darlo por bueno.
#   2. tar de las fotos (volumen del backend), también validado.
#   3. Solo después de un respaldo bueno se borran los viejos (más de RESPALDO_DIAS días), y siempre quedan
#      al menos los 3 más recientes.
#   4. Si algo falla, avisa (RESPALDO_AVISO_URL) y no borra nada.
#
# Uso con cron (ver docs/despliegue.md):
#   15 3 * * * bash /opt/clinica/scripts/respaldo.sh >> "$HOME/respaldos-clinica/respaldo.log" 2>&1
#
# Variables opcionales:
#   PROYECTO_DIR        carpeta del docker-compose.yml          (/opt/clinica)
#   RESPALDO_DIR        dónde se guardan, fuera del repositorio ($HOME/respaldos-clinica)
#   RESPALDO_DIAS       días que se conservan                   (14)
#   RESPALDO_AVISO_URL  monitor tipo healthchecks.io: recibe un ping si sale bien y <url>/fail si falla
#
# Los respaldos tienen datos reales de pacientes: la carpeta queda solo para el usuario (700).
set -euo pipefail

PROYECTO_DIR="${PROYECTO_DIR:-/opt/clinica}"
RESPALDO_DIR="${RESPALDO_DIR:-$HOME/respaldos-clinica}"
RESPALDO_DIAS="${RESPALDO_DIAS:-14}"
RESPALDO_AVISO_URL="${RESPALDO_AVISO_URL:-}"
FECHA="$(date +%F_%H%M)"
BASE="$RESPALDO_DIR/base_$FECHA.dump"
FOTOS="$RESPALDO_DIR/fotos_$FECHA.tgz"

registrar() { echo "[$(date '+%F %T')] $*"; }

avisar() { # $1: "" si salió bien, "/fail" si falló
  if [ -n "$RESPALDO_AVISO_URL" ]; then
    curl -fsS -m 10 --retry 3 -o /dev/null "${RESPALDO_AVISO_URL}$1" || registrar "no se pudo avisar al monitor"
  fi
}

fallo() {
  registrar "ERROR: $1" >&2
  rm -f "$BASE.parcial" "$FOTOS.parcial"
  avisar /fail
  exit 1
}
trap 'fallo "falló el comando de la línea $LINENO"' ERR

# Borra los respaldos viejos de un tipo (patrón), dejando siempre los 3 más recientes
borrar_viejos() {
  find "$RESPALDO_DIR" -maxdepth 1 -name "$1" -printf '%T@ %p\n' | sort -rn | tail -n +4 | cut -d' ' -f2- |
    while read -r archivo; do
      if [ -n "$(find "$archivo" -mtime +"$RESPALDO_DIAS")" ]; then
        rm -f -- "$archivo"
        registrar "borrado $archivo"
      fi
    done
}

umask 077
mkdir -p "$RESPALDO_DIR"
chmod 700 "$RESPALDO_DIR"
cd "$PROYECTO_DIR"

# 1. Base. Usuario y base salen de las variables del contenedor: no hace falta cargar el .env
docker compose exec -T db sh -c 'pg_dump -U "$POSTGRES_USER" -Fc "$POSTGRES_DB"' > "$BASE.parcial"
# (la lista se guarda primero: con pipefail, grep -q cortaría a pg_restore y parecería un fallo)
LISTA="$(docker compose exec -T db pg_restore --list < "$BASE.parcial")" || fallo "pg_restore no puede leer el respaldo de la base"
grep -q 'TABLE DATA public tbl_pacientes' <<< "$LISTA" || fallo "el respaldo de la base no trae los datos de tbl_pacientes"
mv "$BASE.parcial" "$BASE"

# 2. Fotos: el volumen montado en /app/fotos del backend (sirve con cualquier nombre de proyecto)
BACKEND="$(docker compose ps -q backend)"
[ -n "$BACKEND" ] || fallo "el contenedor del backend no está corriendo"
VOLUMEN="$(docker inspect -f '{{range .Mounts}}{{if eq .Destination "/app/fotos"}}{{.Name}}{{end}}{{end}}' "$BACKEND")"
[ -n "$VOLUMEN" ] || fallo "no se encontró el volumen de fotos del backend"
docker run --rm -v "$VOLUMEN":/fotos:ro -v "$RESPALDO_DIR":/out alpine \
  tar czf "/out/$(basename "$FOTOS").parcial" -C /fotos .
tar tzf "$FOTOS.parcial" > /dev/null || fallo "el respaldo de las fotos no se puede leer"
mv "$FOTOS.parcial" "$FOTOS"

# 3. Con un respaldo bueno, ya se pueden borrar los viejos
borrar_viejos 'base_*.dump'
borrar_viejos 'fotos_*.tgz'

registrar "OK base $(du -h "$BASE" | cut -f1), fotos $(du -h "$FOTOS" | cut -f1) en $RESPALDO_DIR"
avisar ""