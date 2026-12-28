# Frontend: orden de las pantallas y pruebas e2e

## Cómo se organiza una pantalla

Cada pantalla separa **lo que se ve** de **lo que hace**:

| Archivo | Contiene | Ejemplo |
|---|---|---|
| `Pantalla.jsx` | Solo JSX y estado de la vista (qué está seleccionado, qué modal está abierto). No importa `api`. | [`views/PermisosRoles.jsx`](../src/views/PermisosRoles.jsx) |
| `pantalla/<nombre>.js` | Reglas puras (validar, agrupar, comparar) y las llamadas al servidor. Sin React. | [`views/permisosRoles/roles.js`](../src/views/permisosRoles/roles.js) |
| `pantalla/use<Nombre>.js` | Cuando el estado es complejo (sondeos, tiempo real), un hook que lo encapsula. | [`components/llamadoTurnos/useLlamadoTurnos.js`](../src/components/llamadoTurnos/useLlamadoTurnos.js) |

Estilos: Tailwind con las clases compartidas de `constants/botones.js` y `constants/formularios.js`, sin hojas CSS por vista.
Avisos: `CustomModal` con `useAviso`; carga: `Cargando` / `CargandoFila`.

## Regla: al tocar una pantalla, se ordena esa pantalla

No se reescriben todas de golpe. Cuando una pantalla se modifica por otro motivo (un bug, un campo nuevo), en el mismo PR:

1. Mover las llamadas a `api` y las reglas a su archivo de lógica.
2. Cambiar los componentes de `react-bootstrap` que use por Tailwind.
3. Si la pantalla está en un flujo principal y no tiene prueba e2e, agregar una (ver abajo).
4. Correr `npm run lint`, `npm run build` y `npm run e2e` antes de abrir el PR.

Pendientes al 2026-10-15 (pantallas que todavía importan `api` directamente):
`RolesUsuarios`, `RegistroEmpleados`, `GestionEmpleados`, `CreacionUsuarios`, `RestablecerPassword`, `header`,
`ReporteTabular`, `ConsultaHistorial`, `ReingresoPacientes`, `RegistroReferencias`, `RegistroPacientes`, `GestionTurno`,
`EgresoPacientes`, `ConsultaTurnos`, `ConsultaPacientes`, `AsignarTurno`, `Login`.

Todavía usan `react-bootstrap`: `BuscadorPacienteRegistro`, `RegistroLaboratorios`, `Psicologia`, `Nutricion`,
`ReingresoPacientes`, `RegistroReferencias`, `ConsultaTurnos`, `ConsultaPacientes`, `WebcamFoto`.

## Pruebas e2e (carpeta `e2e/`)

Recorren en un navegador real los flujos principales:

| Archivo | Flujo |
|---|---|
| `sesion.setup.js` | Login (contraseña incorrecta y correcta). Guarda la sesión para los demás. |
| `pacientes.spec.js` | Consulta de pacientes: datos, pestañas de turnos y faltas, descarga del carné. |
| `turnos.spec.js` | Crear un turno en el calendario; llamar un turno con la TV abierta en otro equipo (pantalla y voz). |
| `laboratorios.spec.js` | Registrar resultados y encontrarlos en la consulta. |
| `reportes.spec.js` | Reporte de egresos y exportación a Excel. |
| `inventario.spec.js` | Crear un artículo, registrar entrada, salida y ajuste a mano, y ver quién hizo cada movimiento. |

### Correrlas en tu PC

```powershell
npm run e2e                          # Chromium de Playwright (instálalo una vez: npx playwright install chromium)
$env:E2E_NAVEGADOR='msedge'; npm run e2e   # o con Microsoft Edge, sin descargar nada
```

- Usan **su propia base, `db_clinica_e2e`**, en el mismo PostgreSQL de `backend/.env`. Se crea sola la primera vez y
  antes de cada corrida se migra y se recargan los datos de prueba, así que siempre empiezan desde el mismo estado.
  El script se niega a trabajar sobre una base cuyo nombre no termine en `_e2e`: nunca toca `db_clinica`.
- Levantan su propio backend (puerto 3101) y frontend (3100): se pueden correr con el entorno de desarrollo abierto.
- Usuario de pruebas: `e2eadmin` (solo existe en la base de pruebas; ver `e2e/config.cjs`).
- Si una falla, en `test-results/` quedan captura y traza: `npx playwright show-trace test-results/<carpeta>/trace.zip`.

En GitHub corren en cada PR y en cada push a `main`; las imágenes de Docker solo se publican si pasan.
Si fallan en CI, el resultado se descarga desde la ejecución en *Actions* → *Artifacts* → `resultados-e2e`.

### Agregar una prueba

- Un archivo `e2e/<flujo>.spec.js`. La sesión ya viene iniciada.
- Buscar elementos como los ve un usuario: `getByRole`, `getByLabel`, `getByPlaceholder`, `getByText`.
- Usar los pacientes ficticios `9100000001..8` (ver `backend/db/datos-prueba.js`).
- `vigilarErrores(page)` de `e2e/ayudas.js` hace fallar la prueba si hay errores de JavaScript o respuestas 5xx.
