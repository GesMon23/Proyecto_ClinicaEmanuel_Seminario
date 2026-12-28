// Aplicación Express: middlewares y montaje de los módulos. server.js solo la levanta.
// El orden de montaje importa: cuando dos routers comparten una URL gana el primero.
const express = require('express');
const cors = require('cors');
const { opcionesCors } = require('./config/cors');
const { crearControlDeAcceso } = require('./config/acceso');
const { registrarPeticionesLentas } = require('./config/peticionesLentas');
const { sinCache, esConsultaLarga, MENSAJE_CONSULTA_LARGA } = require('./shared/http');

const auth = require('./modules/auth');
const consultas = require('./modules/consultas');
const estadisticas = require('./modules/estadisticas');
const inventario = require('./modules/inventario');
const llamados = require('./modules/llamados');
const pacientes = require('./modules/pacientes');
const qr = require('./modules/qr');
const registros = require('./modules/registros');
const reportes = require('./modules/reportes');
const turnos = require('./modules/turnos');
const usuarios = require('./modules/usuarios');
const { FOTOS_DIR, opcionesEstaticas } = require('./modules/pacientes/fotos');
const { pool } = require('./shared/database');

// Para Docker y el monitoreo: 200 si el proceso responde y la BD acepta consultas, 503 si no
async function salud(_req, res) {
  try {
    await pool.query('SELECT 1');
    res.json({ estado: 'ok' });
  } catch {
    res.status(503).json({ estado: 'error', detalle: 'Base de datos no disponible' });
  }
}

// opciones.cargarAcceso: solo para pruebas (simula usuarios y permisos sin la base)
function crearApp(opciones = {}) {
  const app = express();
  // req.ip = IP real del cliente: se confía en X-Forwarded-For solo cuando viene de la red de Docker o de localhost
  // (Caddy y nginx). Un cliente de internet no puede falsearla, y los límites por IP de auth no cuentan a todos como uno.
  app.set('trust proxy', 'loopback, linklocal, uniquelocal');
  // Primero de todo: también los 401/403 del control de acceso y los errores salen sin caché
  app.use(sinCache);
  app.get(['/health', '/api/health'], salud);
  // Toda petición que pase de PETICION_LENTA_MS deja una línea [lenta] en el log (la salud queda fuera)
  app.use(registrarPeticionesLentas());
  // Un origen no permitido recibe 403 (sin pasar por el manejador de errores ni ensuciar el log)
  const politicaCors = cors(opcionesCors);
  app.use((req, res, next) => politicaCors(req, res, (err) => (err ? res.status(403).json({ error: 'Origen no permitido' }) : next())));
  // Sesión, usuario activo y permiso de la pestaña (config/acceso.js y config/permisos.js), antes de leer el cuerpo
  app.use(crearControlDeAcceso({ cargarAcceso: opciones.cargarAcceso }));
  app.use(express.json({ limit: '50mb' }));

  // El frontend usa baseURL '/api', pero algunos proxies quitan el prefijo: cada router responde en ambos
  const enRaizYApi = (...routers) => routers.forEach((r) => { app.use(r); app.use('/api', r); });
  const enPrefijos = (prefijos, ...routers) => prefijos.forEach((p) => routers.forEach((r) => app.use(p, r)));

  // QR y llamados van primero: sus URLs (/api/qr, /api/turnos/llamado-*) las taparían rutas con parámetro
  // como /api/:noafiliacion (laboratorios) o /turnos/:noafiliacion (consulta de pacientes)
  app.use(qr.router);
  app.use(llamados.router);

  enRaizYApi(consultas.laboratorios, turnos.router, reportes.pacientes, reportes.fallecidos, estadisticas.router);
  // Fotos de pacientes: con sesión y permiso (config/permisos.js) y sin guardarse en ninguna caché
  app.use('/fotos', express.static(FOTOS_DIR, opcionesEstaticas));
  app.use('/api/fotos', express.static(FOTOS_DIR, opcionesEstaticas));

  enRaizYApi(auth.router, pacientes.formularios, usuarios.router);
  enPrefijos(['/api/psicologia', '/psicologia'], registros.psicologia, consultas.psicologia);
  enPrefijos(['/api/nutricion', '/nutricion'], registros.nutricion, consultas.nutricion);
  enRaizYApi(
    registros.referencias, reportes.nuevoIngreso, consultas.referencias, registros.catalogos,
    pacientes.actualizacion, pacientes.egreso, pacientes.reingreso, pacientes.consulta, pacientes.registro
  );
  // Antes se montaba en '/api' a secas: el frontend pide /api/laboratorios/... y guardar laboratorios daba 404
  app.use('/laboratorios', registros.laboratorios);
  app.use('/api/laboratorios', registros.laboratorios);
  enRaizYApi(reportes.faltistas, reportes.egreso, inventario.router);

  // Errores que no atendió ninguna ruta (p. ej. JSON malformado): respuesta JSON, sin la página HTML de Express
  // con la traza y las rutas del servidor
  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'El cuerpo de la petición no es un JSON válido' });
    if (err.type === 'entity.too.large') return res.status(413).json({ error: 'La petición es demasiado grande' });
    if (esConsultaLarga(err)) return res.status(503).json({ error: MENSAJE_CONSULTA_LARGA });
    console.error('Error no controlado:', err);
    return res.status(err.status || 500).json({ error: 'Error interno del servidor' });
  });

  return app;
}

module.exports = { crearApp };
