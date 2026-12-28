#!/usr/bin/env bash
# Prueba de restauración: carga un respaldo en una base NUEVA y temporal (nunca encima de la que está en uso),
# compara las filas de las tablas principales con la base en uso y borra la base temporal al terminar.
#
# Uso: bash scripts/probar-restauracion.sh [archivo.dump]
#      sin archivo, usa el más reciente de RESPALDO_DIR ($HOME/respaldos-clinica)
#
# Hacerla al menos una vez después de configurar el respaldo diario, y cada vez que cambie el servidor.
set -euo pipefail

PROYECTO_DIR="${PROYECTO_DIR:-/opt/clinica}"
RESPALDO_DIR="${RESPALDO_DIR:-$HOME/respaldos-clinica}"
PRUEBA="restauracion_prueba"
TABLAS="tbl_pacientes tbl_turnos tbl_laboratorios tbl_egresos tbl_usuarios tbl_empleados
  tbl_inv_articulos tbl_inv_lotes tbl_inv_movimientos tbl_inv_movimiento_detalle"

ARCHIVO="${1:-$(find "$RESPALDO_DIR" -maxdepth 1 -name 'base_*.dump' -printf '%T@ %p\n' 2>/dev/null | sort -rn | head -n 1 | cut -d' ' -f2-)}"
if [ -z "$ARCHIVO" ] || [ ! -f "$ARCHIVO" ]; then
  echo "No se encontró el respaldo (${ARCHIVO:-ninguno en $RESPALDO_DIR})" >&2
  exit 1
fi

cd "$PROYECTO_DIR"

# psql dentro del contenedor de la base: $1 = base, $2 = consulta
consultar() {
  docker compose exec -T db sh -c 'psql -X -q -t -A -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d "$1" -c "$2"' sh "$1" "$2"
}

# t o f: ¿la base $1 tiene la tabla $2?
existe() { consultar "$1" "SELECT to_regclass('public.$2') IS NOT NULL"; }

EN_USO="$(docker compose exec -T db sh -c 'echo "$POSTGRES_DB"' | tr -d '\r')"
if [ "$EN_USO" = "$PRUEBA" ]; then
  echo "La base en uso se llama $PRUEBA: no se puede probar aquí" >&2
  exit 1
fi

borrar_prueba() { consultar postgres "DROP DATABASE IF EXISTS $PRUEBA WITH (FORCE)" > /dev/null; }
trap borrar_prueba EXIT

echo "Respaldo: $ARCHIVO"
borrar_prueba
consultar postgres "CREATE DATABASE $PRUEBA" > /dev/null
docker compose exec -T db sh -c 'pg_restore -U "$POSTGRES_USER" -d "$1" --no-owner --exit-on-error' sh "$PRUEBA" < "$ARCHIVO"

echo
printf '%-28s %12s %12s\n' "tabla" "en uso" "restaurada"
correcto=1
faltan=0
for tabla in $TABLAS; do
  # Una tabla de una migración posterior puede faltar: en la base en uso (aún sin actualizar) o en un respaldo anterior
  # (en variables: si la consulta falla, el script se detiene en lugar de saltarse la tabla)
  hay_en_uso="$(existe "$EN_USO" "$tabla")"
  hay_restaurada="$(existe "$PRUEBA" "$tabla")"
  if [ "$hay_en_uso" != t ]; then continue; fi
  if [ "$hay_restaurada" != t ]; then
    printf '%-28s %12s %12s\n' "$tabla" "-" "no está"
    faltan=1
    continue
  fi
  en_uso="$(consultar "$EN_USO" "SELECT count(*) FROM public.$tabla")"
  restaurada="$(consultar "$PRUEBA" "SELECT count(*) FROM public.$tabla")"
  printf '%-28s %12s %12s\n' "$tabla" "$en_uso" "$restaurada"
  # La base en uso pudo crecer después del respaldo; lo que no puede pasar es que la restaurada quede vacía
  if [ "$en_uso" -gt 0 ] && [ "$restaurada" -eq 0 ]; then correcto=0; fi
done
echo

if [ "$correcto" -eq 1 ] && [ "$faltan" -eq 1 ]; then
  echo "AVISO: se restauró lo que trae el respaldo, pero es anterior a alguna tabla. Haga uno nuevo con scripts/respaldo.sh y repita la prueba."
elif [ "$correcto" -eq 1 ]; then
  echo "OK: el respaldo se restauró completo en una base aparte (ya borrada)."
else
  echo "ERROR: alguna tabla quedó vacía al restaurar. Revisar el respaldo." >&2
  exit 1
fi