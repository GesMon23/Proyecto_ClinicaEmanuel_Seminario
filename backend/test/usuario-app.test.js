// Usuario limitado de la aplicación (db/usuarioApp.js). Solo corre si PGAPP_USER está definido (el CI lo define).
const { test, after } = require('node:test');
const { assert, pool } = require('./helpers');

const conUsuarioApp = !!process.env.PGAPP_USER;

after(() => pool.end());

test('usuario de la aplicación: sin superusuario y sin poder cambiar el esquema', { skip: !conUsuarioApp && 'PGAPP_USER no definido' }, async () => {
  const { rows: [r] } = await pool.query(
    'SELECT current_user AS usuario, rolsuper, rolcreaterole, rolcreatedb, rolbypassrls FROM pg_roles WHERE rolname = current_user');
  assert.equal(r.usuario, process.env.PGAPP_USER);
  assert.deepEqual([r.rolsuper, r.rolcreaterole, r.rolcreatedb, r.rolbypassrls], [false, false, false, false]);

  await assert.rejects(pool.query('CREATE TABLE public.zz_no_debe_existir (id int)'), /permission denied|permiso denegado/);
  await assert.rejects(pool.query('DROP TABLE public.tbl_pacientes'), /must be owner|debe ser dueño/);
  await assert.rejects(pool.query('SELECT * FROM public.schema_migraciones'), /permission denied|permiso denegado/);

  // Lo que sí necesita la aplicación: leer datos
  const { rows: [{ total }] } = await pool.query('SELECT count(*)::int AS total FROM public.tbl_pacientes');
  assert.ok(total >= 0);
});
