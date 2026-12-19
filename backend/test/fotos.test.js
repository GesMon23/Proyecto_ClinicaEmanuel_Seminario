// Fotos de pacientes: cada foto es solo de su paciente (nunca por prefijo), se valida el contenido, no se guarda en
// cachés y no quedan fotos viejas. No usa la base: el repositorio se simula y los archivos de prueba (prefijo
// ZZPRUEBAFOTO) se borran al terminar.
const test = require('node:test');
const { after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const express = require('express');
// Las variables de la base (db/pool.js las exige al cargarse), aunque esta prueba no consulta la base
require('dotenv').config({ path: path.join(__dirname, '..', '.env'), quiet: true });
const fotos = require('../src/modules/pacientes/fotos');
const repo = require('../src/modules/pacientes/pacientes.repository');
const service = require('../src/modules/pacientes/pacientes.service');
const pacientesModule = require('../src/modules/pacientes');
const { HttpError } = require('../src/shared/http');

const PREFIJO = 'ZZPRUEBAFOTO';
const ruta = (nombre) => path.join(fotos.FOTOS_DIR, nombre);
const crear = (nombre, contenido = 'x') => fs.writeFileSync(ruta(nombre), contenido);
const existe = (nombre) => fs.existsSync(ruta(nombre));
const deLaPrueba = () => fs.readdirSync(fotos.FOTOS_DIR).filter((f) => f.startsWith(PREFIJO) || f.startsWith(`.${PREFIJO}`));

// Cabeceras mínimas de cada formato (el contenido se reconoce por los primeros bytes)
const JPG = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(32)]);
const PNG = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.alloc(32)]);
const WEBP = Buffer.concat([Buffer.from('RIFF'), Buffer.alloc(4), Buffer.from('WEBPVP8 '), Buffer.alloc(32)]);
const dataUrl = (tipo, datos) => `data:image/${tipo};base64,${datos.toString('base64')}`;
const esError = (status) => (e) => e instanceof HttpError && e.status === status;

// Reemplaza funciones del repositorio durante una prueba
async function conRepo(cambios, fn) {
  const originales = Object.fromEntries(Object.keys(cambios).map((k) => [k, repo[k]]));
  Object.assign(repo, cambios);
  try {
    return await fn();
  } finally {
    Object.assign(repo, originales);
  }
}

after(() => deLaPrueba().forEach((f) => fs.unlinkSync(ruta(f))));

test('la foto de un paciente nunca es la de otro cuya afiliación empieza igual', () => {
  crear(`${PREFIJO}12.jpg`);
  crear(`${PREFIJO}12PG.jpg`);
  crear(`${PREFIJO}125845.jpg`);

  assert.equal(fotos.rutaFotoPorId(`${PREFIJO}1`), null, 'sin foto propia no se toma la de otro');
  assert.equal(fotos.rutaFotoPorId(`${PREFIJO}125`), null);
  assert.equal(path.basename(fotos.rutaFotoPorId(`${PREFIJO}12`)), `${PREFIJO}12.jpg`);
  assert.equal(path.basename(fotos.rutaFotoPorId(`${PREFIJO}12PG`)), `${PREFIJO}12PG.jpg`, 'una afiliación con sufijo es otro paciente');

  assert.equal(fotos.existeFoto(`${PREFIJO}1`), false);
  assert.equal(fotos.existeFoto(`${PREFIJO}12`), true);
  assert.equal(fotos.resolverRutaFoto({}, `${PREFIJO}125`), null);
});

test('solo se aceptan imágenes JPG o PNG reales, de hasta 5 MB', () => {
  assert.throws(() => fotos.prepararFotoActualizacion(`${PREFIJO}1`, dataUrl('jpeg', Buffer.from('<script>alert(1)</script>'))), esError(400), 'texto con encabezado de imagen');
  assert.throws(() => fotos.prepararFotoActualizacion(`${PREFIJO}1`, dataUrl('webp', WEBP)), esError(400), 'WebP: el carné no lo lee');
  assert.throws(() => fotos.prepararFotoActualizacion(`${PREFIJO}1`, JPG.toString('base64')), esError(400), 'en la actualización, solo data URL');
  assert.throws(() => fotos.prepararFotoActualizacion(`${PREFIJO}1`, 'data:image/jpeg;base64,no es base64!'), esError(400));
  const grande = Buffer.concat([JPG, Buffer.alloc(fotos.MAX_BYTES)]);
  assert.throws(() => fotos.prepararFotoActualizacion(`${PREFIJO}1`, dataUrl('jpeg', grande)), esError(413));

  // La extensión sale del contenido, no de lo que declara el navegador
  assert.equal(fotos.prepararFotoActualizacion(`${PREFIJO}1`, dataUrl('png', JPG)).nombre, `${PREFIJO}1.jpg`);
  assert.equal(fotos.prepararFotoActualizacion(`${PREFIJO}1`, dataUrl('jpeg', PNG)).nombre, `${PREFIJO}1.png`);

  // En el registro una foto inválida se descarta (el paciente se registra sin foto); base64 sin prefijo sí se acepta
  assert.equal(fotos.prepararFotoRegistro(`${PREFIJO}1`, Buffer.from('hola').toString('base64')), null);
  assert.equal(fotos.prepararFotoRegistro(`${PREFIJO}1`, JPG.toString('base64')).nombre, `${PREFIJO}1.jpg`);
  assert.equal(existe(`${PREFIJO}1.jpg`), false, 'validar no escribe nada');
});

test('guardar una foto borra las anteriores del paciente y no toca las de otros', () => {
  crear(`${PREFIJO}7.png`);
  crear(`${PREFIJO}7.webp`);
  crear(`${PREFIJO}70.jpg`);
  const nombre = fotos.prepararFotoActualizacion(`${PREFIJO}7`, dataUrl('jpeg', JPG)).guardar();

  assert.equal(nombre, `${PREFIJO}7.jpg`);
  assert.deepEqual(fs.readFileSync(ruta(nombre)), JPG);
  assert.equal(existe(`${PREFIJO}7.png`), false);
  assert.equal(existe(`${PREFIJO}7.webp`), false);
  assert.equal(existe(`${PREFIJO}70.jpg`), true, 'la foto de otro paciente sigue');
  assert.deepEqual(deLaPrueba().filter((f) => f.endsWith('.tmp')), [], 'no quedan temporales');
});

test('registro: la foto se escribe solo si el paciente quedó registrado', async () => {
  crear(`${PREFIJO}8.png`, 'foto del paciente que ya existía');
  const datos = { noafiliacion: `${PREFIJO}8`, photo: dataUrl('jpeg', JPG) };

  await conRepo({ insertarPaciente: async () => { throw new Error('la afiliación ya existe'); } }, () =>
    assert.rejects(service.registrarPaciente(datos, 'prueba'), /ya existe/));
  assert.equal(fs.readFileSync(ruta(`${PREFIJO}8.png`), 'utf8'), 'foto del paciente que ya existía', 'no se pisa la foto de otro');
  assert.equal(existe(`${PREFIJO}8.jpg`), false);

  let urlFoto;
  await conRepo({ insertarPaciente: async (p) => { urlFoto = p[20]; return [{ noafiliacion: `${PREFIJO}9` }]; } }, () =>
    service.registrarPaciente({ noafiliacion: `${PREFIJO}9`, photo: dataUrl('jpeg', JPG) }, 'prueba'));
  assert.equal(urlFoto, `${PREFIJO}9.jpg`, 'url_foto con el nombre de la foto');
  assert.equal(existe(`${PREFIJO}9.jpg`), true);
});

test('actualización: con un paciente inexistente no se escribe ninguna foto', async () => {
  await conRepo({ existeNoAfiliacion: async () => false }, () =>
    assert.rejects(service.subirFoto(`${PREFIJO}10`, dataUrl('jpeg', JPG), 'prueba'), esError(404)));
  assert.equal(existe(`${PREFIJO}10.jpg`), false);
});

test('las fotos se entregan sin guardarse en ninguna caché', async () => {
  crear(`${PREFIJO}11.jpg`, JPG);
  crear(`.${PREFIJO}11.jpg.tmp`, JPG);
  const app = express();
  app.use('/fotos', express.static(fotos.FOTOS_DIR, fotos.opcionesEstaticas));
  app.use(pacientesModule.actualizacion);
  const servidor = app.listen(0);
  const url = `http://127.0.0.1:${servidor.address().port}`;
  try {
    for (const r of [`/fotos/${PREFIJO}11.jpg`, `/Afoto/${PREFIJO}11`]) {
      const respuesta = await fetch(url + r);
      assert.equal(respuesta.status, 200, r);
      assert.equal(respuesta.headers.get('cache-control'), 'private, no-store', r);
    }
    assert.equal((await fetch(`${url}/fotos/.${PREFIJO}11.jpg.tmp`)).status, 404, 'los temporales ocultos no se sirven');
  } finally {
    servidor.close();
  }
});
