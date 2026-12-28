require('dotenv').config({ quiet: true });
// Antes que express y pg: la instrumentación los envuelve al cargarse (solo si OTEL_EXPORTER_OTLP_ENDPOINT está definido)
require('./src/config/telemetria').iniciarTelemetria();
const { jwtSecret } = require('./src/shared/auth');
jwtSecret(); // sin JWT_SECRET no se arranca (la BD se valida al cargar db/pool.js)
if (!require('./src/utils/mailer').correoConfigurado()) {
  console.warn('[correo] Sin configurar (SMTP_* o MAIL_PROVIDER/MAIL_API_KEY y MAIL_FROM): la recuperación de contraseña responderá que no está disponible');
}
const { crearApp } = require('./src/app');
const turnos = require('./src/modules/turnos');

const PORT = process.env.PORT || 3001;

// Un error que nadie atendió deja el proceso en un estado desconocido: se registra con la marca [fatal] (para buscarlo
// con grep o un monitor de logs) y el proceso termina; Docker lo vuelve a levantar (restart: unless-stopped)
const terminarPorError = (tipo) => (err) => {
  console.error(`[fatal] ${tipo}:`, err);
  process.exit(1);
};
process.on('uncaughtException', terminarPorError('excepción sin atender'));
process.on('unhandledRejection', terminarPorError('promesa rechazada sin atender'));

crearApp().listen(PORT, () => {
  console.log(`Servidor corriendo en el puerto ${PORT}`);
  turnos.iniciarTareas();
});
