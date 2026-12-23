// Envío de correos: el transporte SMTP lleva tiempo límite (si el proveedor no responde, el usuario no espera minutos)
const { test } = require('node:test');
const assert = require('node:assert/strict');

test('mailer: el transporte SMTP corta la conexión, el saludo y la respuesta a tiempo', () => {
  const previas = { SMTP_HOST: process.env.SMTP_HOST, SMTP_USER: process.env.SMTP_USER, SMTP_PASS: process.env.SMTP_PASS };
  Object.assign(process.env, { SMTP_HOST: 'smtp.ejemplo.invalid', SMTP_USER: 'u', SMTP_PASS: 'p' });
  const ruta = require.resolve('../src/utils/mailer');
  delete require.cache[ruta];
  try {
    const mailer = require('../src/utils/mailer');
    const { options } = mailer.getTransport();
    assert.equal(options.connectionTimeout, mailer.TIEMPO_LIMITE_MS);
    assert.equal(options.greetingTimeout, mailer.TIEMPO_LIMITE_MS);
    assert.equal(options.socketTimeout, mailer.TIEMPO_LIMITE_MS * 2);
    assert.ok(mailer.TIEMPO_LIMITE_MS <= 15000, 'unos segundos, no minutos');
  } finally {
    for (const [k, v] of Object.entries(previas)) {
      if (v === undefined) delete process.env[k]; else process.env[k] = v;
    }
    delete require.cache[ruta];
  }
});
