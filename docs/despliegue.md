# Despliegue

El sistema corre con `docker compose` en cuatro contenedores: PostgreSQL (`db`), API (`backend`),
frontend con nginx (`frontend`) y, en los servidores, Caddy (`caddy`) para HTTPS. El mismo
`docker-compose.yml` sirve para todos los entornos; cada uno tiene su propio `.env` (plantilla: `.env.example`).

```
Internet ──443──> caddy ──> frontend (nginx: SPA + /api) ──> backend :3001 ──> db :5432
                                                               │
                                                     volúmenes: fotos, tmp       volumen: pgdata
```

| Entorno        | Dominio                       | Imágenes                     | Datos                         |
|----------------|-------------------------------|------------------------------|-------------------------------|
| Local          | http://localhost:8080         | se construyen (`--build`)    | de prueba                     |
| Preproducción  | https://pre.clinicaemanuel.com.gt | `ETIQUETA=<sha>` del CI  | copia **anonimizada**         |
| Producción     | https://clinicaemanuel.com.gt | la misma `<sha>` ya probada  | reales, con respaldo diario   |

## Probar en local

Requiere Docker Desktop.

```bash
cp .env.example .env        # completar PGPASSWORD y JWT_SECRET
docker compose up --build   # http://localhost:8080
docker compose exec -e ADMIN_USUARIO=admin -e ADMIN_CONTRASENIA='Temporal#2026' backend node db/crear-admin.js
```

## Cómo se publica una versión

1. Cada push a `main` corre el CI (`.github/workflows/main.yml`): lint, build, migraciones sobre una base
   nueva y todas las pruebas. Si pasa, publica `ghcr.io/gesmon23/proyecto_clinicaemanuel_seminario/{backend,frontend}`
   con dos etiquetas: el SHA del commit y `main`.
2. **Preproducción:** en el servidor, poner `ETIQUETA=<sha>` en `.env` y:
   ```bash
   docker compose --profile tls pull
   docker compose --profile tls up -d
   curl -fsS https://pre.clinicaemanuel.com.gt/api/health
   ```
3. **Producción:** lo mismo con **la misma etiqueta** que se probó en preproducción. Nunca se construye
   en el servidor.
4. **Volver atrás:** poner la etiqueta anterior y repetir `pull` + `up -d`. Ojo: las migraciones no se
   deshacen solas; si la versión nueva aplicó una, revisar que la anterior siga funcionando con ella.

## Base de datos

- **Migraciones** (`backend/db/migraciones/NNN_nombre.sql`): el backend las aplica al arrancar, cada una
  en su transacción, registradas en `schema_migraciones`. Si una falla, el backend no arranca y la versión
  anterior sigue intacta. Para cambiar el esquema se agrega un archivo nuevo; nunca se edita uno aplicado
  (el runner lo detecta por hash y se detiene).
- **Primer usuario** de un entorno nuevo: `crear-admin.js` (arriba). Queda con todos los roles y debe
  cambiar la contraseña al ingresar. `backend/db/semillas/` es solo para desarrollo.
- **Tiempo máximo por consulta:** 30 s (`PG_STATEMENT_TIMEOUT_MS`). PostgreSQL cancela la consulta y la API responde
  503 con un mensaje claro; el log deja `[consulta cancelada] MÉTODO /ruta`. Las migraciones no tienen límite.

## Respaldos

Tres copias: el respaldo diario en el servidor, el snapshot automático de Lightsail y una copia fuera de AWS.

1. **Diario en el servidor** con `scripts/respaldo.sh`: base (`pg_dump`, validada con `pg_restore --list`) y fotos
   (validadas con `tar`). Los viejos se borran solo después de un respaldo bueno y siempre quedan los 3 últimos.
   Se guardan en `~/respaldos-clinica` (fuera del repositorio, carpeta solo del usuario). Para programarlo:
   ```bash
   mkdir -p ~/respaldos-clinica
   bash /opt/clinica/scripts/respaldo.sh                 # una vez a mano: debe terminar con "OK base ..., fotos ..."
   crontab -e                                            # y agregar la línea:
   15 3 * * * bash /opt/clinica/scripts/respaldo.sh >> "$HOME/respaldos-clinica/respaldo.log" 2>&1
   ```
   Opcional: `RESPALDO_DIAS` (14 por omisión) y `RESPALDO_AVISO_URL` (ver Monitoreo), puestas en la línea del cron.
2. **Prueba de restauración** (al configurarlo y cuando cambie el servidor): `bash /opt/clinica/scripts/probar-restauracion.sh`
   carga el último respaldo en una base nueva y temporal, compara las filas de las tablas principales con la base en
   uso y la borra. Nunca toca la base en uso.
3. **Fuera de AWS**, al menos una vez por semana, desde la computadora de la clínica:
   ```bash
   scp -i <llave.pem> "ubuntu@<ip>:respaldos-clinica/*_$(date +%F)_*" <carpeta-local>/
   ```
   Tienen datos reales de pacientes: nunca en el repositorio ni en carpetas compartidas.

**Después de restaurar en una base nueva hay que volver a fijar la zona horaria.** `pg_dump` no guarda los ajustes de
la base, y la migración 014 no se repite porque ya figura como aplicada. En UTC, los turnos del día se marcarían como
faltantes desde las 18:00:

```bash
docker compose exec -T db psql -U "$PGUSER" -d "$PGDATABASE" \
  -c "ALTER DATABASE \"$PGDATABASE\" SET timezone TO 'America/Guatemala'"
docker compose restart backend                                   # si ya estaba corriendo: aplica a conexiones nuevas
docker compose exec -T db psql -U "$PGUSER" -d "$PGDATABASE" -c 'SHOW timezone'   # debe decir America/Guatemala
```

## Monitoreo

- **Disponibilidad:** un monitor externo gratuito (UptimeRobot u otro) que pida `https://<dominio>/api/health` cada
  5 minutos y avise por correo. Responde `{"estado":"ok"}` solo si el backend y la base funcionan.
- **Respaldo que falla:** un monitor de tareas (healthchecks.io u otro) en `RESPALDO_AVISO_URL`: el script le avisa
  cuando sale bien y cuando falla, y el monitor avisa también si un día no llegó ningún aviso.
- **Errores del backend:** los que tumban el proceso quedan con la marca `[fatal]` (Docker lo vuelve a levantar) y las
  consultas canceladas con `[consulta cancelada]`. Para revisarlos:
  ```bash
  docker compose logs backend --since 24h | grep -E '\[fatal\]|\[consulta cancelada\]|\[lenta\]'
  ```

## Variables importantes

| Variable | Notas |
|---|---|
| `JWT_SECRET` | Obligatoria y distinta por entorno; el backend no arranca sin ella. |
| `PGDATABASE`, `PGUSER`, `PGPASSWORD` | Crean la base en el primer arranque del contenedor `db`. `PGUSER` es el dueño (superusuario en la imagen de PostgreSQL): solo corre las migraciones. |
| `PGAPP_USER`, `PGAPP_PASSWORD` | Usuario limitado con el que corre la aplicación: sin superusuario, solo lee y escribe datos y ejecuta procedimientos. El backend lo crea y le da permisos al arrancar (`db/usuarioApp.js`). Recomendado en todo servidor; vacío, la aplicación usa `PGUSER`. |
| `DOMINIO` | Caddy obtiene y renueva el certificado de este dominio (el DNS debe apuntar al servidor). |
| `PUERTO_HTTP` | En servidores `127.0.0.1:8080`, para que solo Caddy exponga 80/443. |
| `CORS_ORIGENES` | Solo si otro dominio consume la API; el propio dominio siempre se acepta. |
| `ETIQUETA` | SHA publicado por el CI. |
| `APP_BASE_URL`, `FRONTEND_URL` | Dirección pública del sistema: arma los enlaces de los correos de recuperación de contraseña. |
| `MAIL_PROVIDER`, `MAIL_API_KEY`, `MAIL_FROM`, `ADMIN_EMAIL`, `SMTP_*` | Correo (SendGrid por API o SMTP). Sin ellas la recuperación de contraseña avisa que no está disponible. |
| `LOGIN_MAX_ATTEMPTS`, `LOGIN_LOCK_MINUTES`, `LOGIN_IP_MAX`, `RECUPERACION_IP_MAX` | Límites del inicio de sesión (opcionales; ver `.env.example`). |
| `PGPOOL_MAX`, `PG_STATEMENT_TIMEOUT_MS` | Conexiones del pool (10) y tiempo máximo por consulta en ms (30000). |
| `PETICION_LENTA_MS`, `OTEL_EXPORTER_OTLP_ENDPOINT`, `OTEL_SERVICE_NAME` | Registro de peticiones lentas (1000 ms) y trazas OpenTelemetry opcionales. |

## Restricciones de la aplicación

- **Una sola réplica del backend por entorno**: la tarea que marca turnos faltantes y los eventos de la
  pantalla de TV viven en memoria del proceso.
- Las fotos se guardan en el volumen `fotos`: `scripts/respaldo.sh` lo respalda junto con la base.

## Pasar del servidor actual a este esquema

El servidor actual corre los contenedores a mano, con PostgreSQL instalado en el host y las fotos
**dentro del contenedor `seminario-backend`** (se pierden si se elimina). Antes de cambiar nada:

```bash
# 1. Sacar las fotos (verificar antes la ruta con: docker exec seminario-backend ls /app)
docker cp seminario-backend:/app/fotos ./fotos-respaldo
# 2. Respaldar la base del host
pg_dump -h 127.0.0.1 -U <usuario> -Fc <base> > migracion.dump
```

Después, **en este orden** (si el backend arranca antes, las migraciones crean un esquema vacío y la
restauración choca con él):

```bash
docker compose up -d db                                           # 3. solo la base
docker compose exec -T db pg_restore -U "$PGUSER" -d "$PGDATABASE" --no-owner < migracion.dump
docker compose run --rm --no-deps -v "$PWD/fotos-respaldo":/origen backend sh -c 'cp -r /origen/. /app/fotos/'
docker compose --profile tls up -d                                # 4. el resto
```

Como la base restaurada ya tiene tablas, la migración 001 se registra como línea base y solo se aplican
las siguientes. Si el respaldo ya traía la migración 014, fijar la zona horaria antes del paso 4 (ver Respaldos).
Ensayarlo completo primero en preproducción.
