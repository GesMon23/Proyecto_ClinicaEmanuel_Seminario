// Peticiones lentas: el log con la ruta declarada (sin números de afiliación) y el filtro de OpenTelemetry que solo
// exporta las trazas de peticiones lentas. No usa la base.
const test = require('node:test');
const assert = require('node:assert/strict');
const express = require('express');
const { registrarPeticionesLentas } = require('../src/config/peticionesLentas');
const { SoloLentas } = require('../src/config/telemetria');

const esperar = (ms) => new Promise((ok) => setTimeout(ok, ms));

test('registra solo las peticiones que pasan del umbral, con la ruta declarada y su prefijo', async () => {
  const lineas = [];
  const app = express();
  app.use(registrarPeticionesLentas({ umbralMs: 40, registrar: (l) => lineas.push(l) }));
  // Como en app.js: el router responde con y sin el prefijo /api
  const router = express.Router();
  router.get('/turnos/:noafiliacion', async (req, res) => { await esperar(Number(req.query.ms)); res.json({ ok: true }); });
  app.use(router);
  app.use('/api', router);
  app.get('/api/turnos/llamado-sse', async (_req, res) => { await esperar(60); res.end(); });
  const servidor = app.listen(0);
  const url = `http://127.0.0.1:${servidor.address().port}`;
  try {
    await fetch(`${url}/api/turnos/1?ms=0`);
    await fetch(`${url}/api/turnos/9100000001?ms=80`);
    await fetch(`${url}/api/turnos/llamado-sse`);
    await esperar(20);
  } finally {
    servidor.close();
  }
  assert.equal(lineas.length, 1, lineas.join('\n'));
  assert.match(lineas[0], /^\[lenta\] GET \/api\/turnos\/:noafiliacion 200 \d+ ms$/);
  assert.doesNotMatch(lineas[0], /9100000001/, 'sin el número de afiliación');
});

test('SoloLentas exporta la traza completa de una petición lenta y descarta la de una rápida', async () => {
  const exportados = [];
  const siguiente = { onEnd: (s) => exportados.push(s.name), forceFlush: async () => {}, shutdown: async () => {} };
  const procesador = new SoloLentas(siguiente, 500);
  const span = (traza, name, ms, raiz) => ({
    name,
    spanContext: () => ({ traceId: traza }),
    parentSpanContext: raiz ? undefined : { isRemote: false },
    duration: [Math.floor(ms / 1000), (ms % 1000) * 1e6],
  });
  procesador.onEnd(span('rapida', 'consulta', 5, false));
  procesador.onEnd(span('rapida', 'GET /api/turnos', 20, true));
  procesador.onEnd(span('lenta', 'consulta lenta', 700, false));
  procesador.onEnd(span('lenta', 'GET /api/reportes', 1200, true));
  await procesador.shutdown();
  assert.deepEqual(exportados, ['consulta lenta', 'GET /api/reportes']);
  assert.equal(procesador.trazas.size, 0, 'no queda nada guardado');
});
