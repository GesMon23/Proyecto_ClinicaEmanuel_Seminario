// Registro de peticiones lentas: toda petición de la API que tarda PETICION_LENTA_MS o más (1000 por omisión) deja
// una línea en el log con método, ruta, estado y duración. Va siempre, con o sin OpenTelemetry (config/telemetria.js),
// para tener al menos esta pista en `docker compose logs backend`.
//
// Se registra la ruta declarada (/turnos/:noafiliacion), no la URL real: sin números de afiliación, DPI ni textos de
// búsqueda en el log.
const umbralLento = () => {
  const n = Number(process.env.PETICION_LENTA_MS);
  return Number.isFinite(n) && n > 0 ? n : 1000;
};

// Los eventos de la pantalla de TV (SSE) quedan abiertos por horas: no son peticiones lentas
const RUTAS_LARGAS = /\/llamado-sse$/;
const esConexionLarga = (req) => RUTAS_LARGAS.test(req.path);

function registrarPeticionesLentas({ umbralMs = umbralLento(), registrar = console.warn } = {}) {
  return (req, res, next) => {
    if (esConexionLarga(req)) return next();
    const inicio = process.hrtime.bigint();
    res.once('finish', () => {
      const ms = Number(process.hrtime.bigint() - inicio) / 1e6;
      if (ms < umbralMs) return;
      // Con el router montado en /api, baseUrl lleva el prefijo y route.path la ruta declarada
      const ruta = req.route?.path ? `${req.baseUrl || ''}${req.route.path}` : '(sin ruta)';
      registrar(`[lenta] ${req.method} ${ruta} ${res.statusCode} ${Math.round(ms)} ms`);
    });
    return next();
  };
}

module.exports = { registrarPeticionesLentas, umbralLento, RUTAS_LARGAS };
