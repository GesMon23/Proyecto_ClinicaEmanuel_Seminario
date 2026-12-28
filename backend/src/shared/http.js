// Error con respuesta HTTP explícita (validaciones, "no encontrado", etc.)
class HttpError extends Error {
  constructor(status, body) {
    super(body && (body.message || body.error || body.detail) ? String(body.message || body.error || body.detail) : `HTTP ${status}`);
    this.status = status;
    this.body = body;
  }
}

function noCache(res) {
  res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
}

// Middleware: ninguna respuesta de la API se guarda en el navegador ni en un proxy (datos de pacientes y usuarios,
// también los errores). Una ruta puede cambiarlo después si algún día sirve algo público.
function sinCache(_req, res, next) {
  noCache(res);
  next();
}

// Consulta cancelada por statement_timeout (db/pool.js): se avisa en lugar del error genérico de cada endpoint
const CONSULTA_CANCELADA = '57014';
const MENSAJE_CONSULTA_LARGA = 'La consulta tardó demasiado y se canceló. Intenta de nuevo o reduce el rango de fechas.';
const esConsultaLarga = (err) => Boolean(err) && err.code === CONSULTA_CANCELADA;

// Envuelve un handler async: los HttpError se responden tal cual y el resto pasa por onError,
// que devuelve [status, body] (cada endpoint conserva el formato de error que ya consume el frontend).
function wrap(handler, onError) {
  return async (req, res) => {
    try {
      await handler(req, res);
    } catch (err) {
      if (err instanceof HttpError) return res.status(err.status).json(err.body);
      if (esConsultaLarga(err)) {
        console.warn(`[consulta cancelada] ${req.method} ${req.baseUrl || ''}${req.route ? req.route.path : req.path}`);
        return res.status(503).json({ error: MENSAJE_CONSULTA_LARGA });
      }
      const [status, body] = onError ? onError(err, req) : [500, { detail: err.message }];
      return res.status(status).json(body);
    }
  };
}

// Errores de regla de negocio que lanzan los procedimientos: RAISE EXCEPTION 'CODIGO: mensaje'
function parseBusinessError(err, codigos) {
  const msg = String((err && err.message) || '');
  const codigo = codigos.find((c) => msg.startsWith(c));
  if (!codigo) return null;
  return { codigo, mensaje: msg.slice(codigo.length).replace(/^:\s*/, '') };
}

module.exports = { HttpError, noCache, sinCache, wrap, parseBusinessError, esConsultaLarga, MENSAJE_CONSULTA_LARGA };
