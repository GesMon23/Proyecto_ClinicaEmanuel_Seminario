// Deja lista la base de las pruebas e2e antes de cada corrida (npm run e2e lo ejecuta primero):
//   1. Crea la base si no existe (por defecto db_clinica_e2e, en el mismo servidor que backend/.env).
//   2. Aplica las migraciones.
//   3. Crea o restablece el usuario de pruebas (todos los roles, todas las clínicas, sin cambio de contraseña pendiente).
//   4. Vuelve a cargar los datos de prueba (pacientes 9100000001..8): cada corrida empieza desde el mismo estado.
// Solo trabaja sobre bases cuyo nombre termina en _e2e, para no tocar nunca la base de desarrollo ni la real.
const path = require('node:path');
const { createRequire } = require('node:module');
const { E2E } = require('./config.cjs');

const BACKEND = path.join(__dirname, '..', 'backend');
const desdeBackend = createRequire(path.join(BACKEND, 'package.json'));
desdeBackend('dotenv').config({ path: path.join(BACKEND, '.env'), quiet: true });
process.env.PGDATABASE = E2E.baseDatos;

const { Client } = desdeBackend('pg');
const bcrypt = desdeBackend('bcryptjs');

async function crearBaseSiFalta() {
  const c = new Client({
    host: process.env.PGHOST || 'localhost', port: Number(process.env.PGPORT || 5432),
    user: process.env.PGUSER, password: process.env.PGPASSWORD, database: 'postgres',
  });
  await c.connect();
  try {
    const { rowCount } = await c.query('SELECT 1 FROM pg_database WHERE datname = $1', [E2E.baseDatos]);
    if (!rowCount) {
      await c.query(`CREATE DATABASE "${E2E.baseDatos}"`);
      console.log(`[e2e] base ${E2E.baseDatos} creada`);
    }
  } finally {
    await c.end();
  }
}

async function prepararUsuario(pool) {
  const { crearAdmin } = desdeBackend('./db/crear-admin');
  const existe = await pool.query('SELECT 1 FROM tbl_usuarios WHERE nombre_usuario = $1', [E2E.usuario]);
  if (!existe.rowCount) {
    await crearAdmin(pool, { ADMIN_USUARIO: E2E.usuario, ADMIN_CONTRASENIA: E2E.contrasenia, ADMIN_DPI: '2900000000001' });
  }
  const { rows: [u] } = await pool.query(
    `UPDATE tbl_usuarios SET contrasenia = $2, estado = true, usuario_actualizacion = 'e2e'
     WHERE nombre_usuario = $1 RETURNING id_usuario`,
    [E2E.usuario, await bcrypt.hash(E2E.contrasenia, 10)]);
  await pool.query(
    'INSERT INTO tbl_usuario_rol (id_usuario, id_rol) SELECT $1, id_rol FROM tbl_roles ON CONFLICT DO NOTHING', [u.id_usuario]);
  await pool.query('DELETE FROM tbl_usuario_clinica WHERE id_usuario = $1', [u.id_usuario]);
}

async function main() {
  if (!E2E.baseDatos.endsWith('_e2e')) throw new Error(`La base de pruebas debe terminar en _e2e (es ${E2E.baseDatos})`);
  await crearBaseSiFalta();
  const pool = desdeBackend('./db/pool');
  try {
    await desdeBackend('./db/migrar').migrar(pool, { log: () => {} });
    await prepararUsuario(pool);
    const { crearDatosPrueba } = desdeBackend('./db/datos-prueba');
    const c = await pool.connect();
    try {
      await c.query('BEGIN');
      await crearDatosPrueba(c);
      await c.query('COMMIT');
    } catch (err) {
      await c.query('ROLLBACK');
      throw err;
    } finally {
      c.release();
    }
    console.log(`[e2e] base ${E2E.baseDatos} lista: migraciones, usuario ${E2E.usuario} y datos de prueba`);
  } finally {
    await pool.end();
  }
}

main().catch((err) => {
  console.error(`[e2e] no se pudo preparar la base: ${err.message}`);
  process.exit(1);
});
