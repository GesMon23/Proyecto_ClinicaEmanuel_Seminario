# CLAUDE.md

Sistema de gestión de pacientes de la **Clínica Médica Renal Emanuel**: registro, reingreso y egreso de pacientes,
consultas y laboratorios, turnos con llamado en pantalla de TV, reportes con exportación a Excel y PDF, carné del
paciente, estadísticas, usuarios, roles y permisos. La interfaz y el código (variables, funciones, archivos y
comentarios) están en **español**: hay que mantenerlo así.

## Comandos

```powershell
# Frontend (raíz)
npm run dev          # Vite en :3000; /api, /fotos, /laboratorios, /turnoLlamado y /upload-foto van por proxy al :3001
npm run lint         # ESLint (baseline: 4 advertencias conocidas, 0 errores)
npm run build
npm run e2e          # Playwright: prepara db_clinica_e2e y levanta su propio backend (:3101) y frontend (:3100)
$env:E2E_NAVEGADOR='msedge'; npm run e2e   # con Microsoft Edge, sin descargar el navegador de Playwright

# Backend (backend/)
npm run dev          # nodemon en :3001 (necesita backend/.env)
npm test             # node --test contra la base de backend/.env
npm run migrar       # aplica las migraciones pendientes
npm run crear-admin  # primer usuario de un entorno nuevo
npm run datos-prueba # pacientes ficticios 9100000001..8
```

Antes de dar un cambio por terminado hay que correr el lint, el build, `npm test` (backend) y, si toca pantallas,
`npm run e2e`. El CI (`.github/workflows/main.yml`, Node 24) corre lo mismo en cada PR y push a `main`.

## Arquitectura

Monolito: un backend Express y una base PostgreSQL. El frontend es React 19 + Vite 7 y en producción lo sirve
nginx. Se despliega con `docker compose` (ver `docs/despliegue.md`).

### Backend (`backend/`, Node 24, CommonJS)

- **Módulos** en `src/modules/<tema>/`: `*.routes.js` (solo HTTP) → `*.service.js` (reglas, sin Express) →
  `*.repository.js` (solo SQL). Un módulo usa a otro solo por lo que exporta su `index.js`.
- **El orden de montaje importa** (`src/app.js`): cuando dos routers comparten una URL gana el primero. Los
  routers responden con y sin el prefijo `/api`.
- **Lo compartido** está en `src/shared/`:
  - `http.js`: `HttpError`, `wrap`, `noCache`, `parseBusinessError`;
  - `database.js`: `withClient`, `withTransaction`, `runWithUser` (fija el usuario para los triggers de
    auditoría), `callProcedure` y `fetchCursor` (procedimientos con `refcursor`, que solo viven dentro de la
    transacción);
  - `auth.js`: JWT y datos de la sesión.
- **Control de acceso centralizado, denegando por defecto:**
  - `src/config/acceso.js` valida el JWT, que el usuario siga activo y el permiso de la ruta;
  - `src/config/permisos.js` dice qué permiso (pestaña, códigos de `tbl_permisos`) pide cada ruta;
  - **toda ruta nueva necesita su regla ahí**: sin regla responde 403, y `test/permisos.test.js` lo comprueba.
- **Llamado de turnos (TV):** eventos por SSE en la memoria del proceso (`modules/llamados/llamados.store.js`), y
  la tarea que marca turnos faltantes también corre en el proceso. Por eso hay **una sola réplica del backend**.
- **Inventario** (`modules/inventario`, migración 016): una sola bodega y registro manual; nada se descuenta solo. La
  existencia está en `tbl_inv_lotes` y solo cambia por los procedimientos `sp_inv_registrar_*`, que guardan el usuario
  de la sesión. Los movimientos no se editan ni se borran (trigger): un error se corrige con un ajuste.
- **Archivos generados:** Excel con ExcelJS (`modules/reportes/excel.js` + `definiciones.js`) y el carné en PDF con
  PDFKit (`modules/pacientes/carnet.js`). Las fotos se guardan en `backend/fotos` (volumen en Docker).

### Frontend (`src/`)

- `layouts/`: cabecera, menú lateral y pie. `routes/`: marco (`layout.jsx`), `ProtectedRoute`, `RequirePermiso`.
- `views/` y `components/<pantalla>/`: las pantallas. La forma de ordenarlas (vista sin `api`, lógica en un
  `.js` aparte) y la regla de "al tocar una pantalla, se ordena esa pantalla" están en `docs/frontend.md`.
- `constants/`:
  - `index.jsx`: `navbarLinks` (menú y título de la cabecera);
  - `permisos.js`: pestañas de cada módulo y el permiso que las abre. Solo decide qué se muestra: el backend
    valida lo mismo;
  - `botones.js`, `formularios.js`, `pestanas.js`, `paginacion.js`: clases compartidas de estilo.
- `config/api.js`: axios con base `/api`, más `encabezadoSesion()` y `descargarArchivo()` para lo que no pasa
  por axios (PDF, QR, fotos).
- PDF del lado del navegador: jsPDF para el reporte del paciente (`components/consultaPacientes/reportePdf.js`) y
  una ventana de impresión para los reportes (`components/reportes/impresion.js`).
- El alias `@/` apunta a `src/`.

## Reglas que no se rompen

- **Migraciones** `backend/db/migraciones/NNN_nombre.sql`: el backend las aplica al arrancar. Una migración
  aplicada **no se edita** (`migrar.js` compara el hash): todo cambio va en una nueva, con el número consecutivo
  siguiente. Un permiso nuevo se crea por migración (ver la 005) y se asigna al menos a Administrador.
- **Errores:** los servicios lanzan `HttpError` con el mensaje en español, listo para mostrarse al usuario. Los
  errores de la base no llegan al navegador.
- **Fechas** en pantalla y reportes en formato dd/mm/aaaa.
- **Secretos:** `.env` y `backend/.env` no se versionan ni se copian a otro lado. Las plantillas son
  `.env.example` y `backend/.env.example`.
- **Base de datos:** la aplicación corre con el usuario limitado `PGAPP_USER` (sin superusuario; lo crea
  `db/usuarioApp.js` al arrancar) y `PGUSER` solo migra. Nada de DDL fuera de las migraciones.
- **CSP:** está en `nginx-cabeceras.conf` y solo permite el propio sitio. Un servicio externo nuevo (mapas, fuentes,
  analítica) hay que agregarlo ahí o el navegador lo bloquea. Toda `location` con `add_header` debe incluir ese archivo.

## Estilos

La guía visual es **`DESIGN.md`** (referencia: plantilla Mediqu con tema verde). La sección 10 resume cómo quedó
aplicada. Mediqu es una plantilla comercial: se toma como referencia, sin copiar su CSS, imágenes, íconos ni logo.

- **Tailwind 3** con `darkMode: 'class'`. Tokens en `tailwind.config.js`: `primario` (`#548C2F`, oscuro
  `#467526`, suave `#EEF3E9`), `titulo`, `texto`, `texto-tenue`, `borde`, `borde-campo`, `fila-alterna`, `fondo`,
  y `exito`, `info`, `advertencia` y `peligro` con sus `-oscuro`/`-suave`. Las escalas `green`, `red` y `blue`
  están reemplazadas por la paleta. Fuente Poppins.
- **Bootstrap 5.3** se importa antes de `index.css` y su `.text-white` lleva `!important`: si otra variante debe
  cambiar el color del texto, usar `max-md:text-white` (o el prefijo que toque) en vez de `text-white` suelto.
- Usar las clases compartidas (`constants/*.js`, `.card`, `.input`, `.table-*` de `index.css`) antes de repetir
  clases sueltas. Botones sólidos en `green-700` por contraste.
- **Modo oscuro:** todo elemento nuevo lleva su variante `dark:` (fondos `slate-950/900/800`). El tema se guarda en
  `localStorage` con la clave `theme`.
- **Celular:** botones, pestañas y controles de al menos 44 px de alto.
- **Reportes:** Excel, impresión, PDF del paciente y carné usan la misma paleta (encabezados `#467526`, texto
  `#3D4465`, bordes `#D7DAE3`, cebra `#F2F2F2`). Si cambia un color de la guía, revisar también esos archivos.

## Rendimiento

- **Base:** los índices de las búsquedas comunes están en la migración 013. Una tabla hija nueva que se busque por
  su padre lleva su índice en la misma migración que la crea (PostgreSQL no indexa las llaves foráneas).
- **Consultas:** nada de una consulta por fila (`for ... await`): una sola con `= ANY($1)` o `unnest`. Las lecturas
  independientes van con `Promise.all` **solo** si cada una usa su propia conexión (`pool.query` o su propio
  `withTransaction`), nunca sobre el mismo cliente `c` de una transacción. Sin `SELECT *` sobre tablas cuando se
  usan pocas columnas.
- **Peticiones lentas:** `config/peticionesLentas.js` registra `[lenta] MÉTODO /ruta 200 ms` desde
  `PETICION_LENTA_MS` (1000). OpenTelemetry (`config/telemetria.js`) solo se activa con
  `OTEL_EXPORTER_OTLP_ENDPOINT` y exporta solo las trazas lentas. Una ruta SSE nueva se agrega a `RUTAS_LARGAS`.
- **Servidor web:** gzip en nginx y zstd/gzip en Caddy, **nunca** sobre los eventos de la TV
  (`/api/turnos/llamado-sse`). Un archivo nuevo de `public/` se agrega a la `location` con caché de un día.
- **Frontend:**
  - Poppins va desde el sitio (`@fontsource/poppins`, grosores 400/500/600; `font-bold` = 600), sin Google Fonts;
  - la pantalla inicial está en `index.html` (`#arranque`) y `public/tema.js` aplica el tema antes de dibujar;
  - las imágenes de la interfaz van en WebP. Los PNG quedan para jsPDF, la impresión y el carné (PDFKit no lee
    WebP; por eso las fotos de pacientes siguen en JPG/PNG);
  - `api.get` reutiliza un GET igual que siga en vuelo;
  - los filtros en memoria usan `useDeferredValue`;
  - `Cargando variante="lista"` es el esqueleto de los listados.
- **Prueba:** `e2e/red-lenta.spec.js` (3G y procesador 4× más lento; nada pedido a otros sitios).

## Pruebas

- **Backend (`backend/test/`):** de integración contra PostgreSQL. Cada prueba corre en una transacción que se
  revierte (`test/helpers.js`), así que no deja datos.
- **e2e (`e2e/`):** Playwright sobre su propia base, `db_clinica_e2e`; el script se niega a usar una base cuyo
  nombre no termine en `_e2e`. Usuario `e2eadmin`. Buscan los elementos por rol, etiqueta y texto visible: al
  cambiar textos o nombres accesibles hay que revisar `e2e/*.spec.js`. Detalles en `docs/frontend.md`.
- No hay git en el PATH de esta máquina: antes de un cambio masivo con scripts, respaldar los archivos.
