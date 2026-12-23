// Usuario limitado de la aplicación (PGAPP_USER / PGAPP_PASSWORD). migrar.js lo prepara en cada arranque, después de
// las migraciones y con el dueño de la base, así las tablas y procedimientos nuevos quedan cubiertos sin más pasos.
//
// Sin superusuario ni dueño de nada: si alguien encontrara una falla en una consulta, no podría borrar tablas, cambiar
// el esquema, crear usuarios ni ejecutar comandos en el servidor; solo leer y escribir datos, como la aplicación.
// La contraseña sale del .env de cada entorno: nunca de una migración versionada.

async function asegurarUsuarioApp(client, { usuario, password, log = console.log }) {
  const rol = client.escapeIdentifier(usuario);
  const { rows: [{ base, dueno }] } = await client.query('SELECT current_database() AS base, current_user AS dueno');
  if (usuario === dueno) throw new Error('PGAPP_USER debe ser distinto de PGUSER (el dueño de la base)');

  const { rowCount: existe } = await client.query('SELECT 1 FROM pg_roles WHERE rolname = $1', [usuario]);
  if (!existe) await client.query(`CREATE ROLE ${rol} LOGIN`);
  await client.query(
    `ALTER ROLE ${rol} WITH LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS PASSWORD ${client.escapeLiteral(password)}`);

  await client.query(`GRANT CONNECT, TEMPORARY ON DATABASE ${client.escapeIdentifier(base)} TO ${rol}`);
  await client.query(`GRANT USAGE ON SCHEMA public TO ${rol}`);
  await client.query(`REVOKE CREATE ON SCHEMA public FROM ${rol}`);
  await client.query(`GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO ${rol}`);
  await client.query(`GRANT USAGE, SELECT, UPDATE ON ALL SEQUENCES IN SCHEMA public TO ${rol}`);
  // ROUTINES: funciones y procedimientos (ALL FUNCTIONS no incluye los procedimientos)
  await client.query(`GRANT EXECUTE ON ALL ROUTINES IN SCHEMA public TO ${rol}`);
  // El registro de migraciones es solo del dueño
  await client.query(`REVOKE ALL ON public.schema_migraciones FROM ${rol}`);

  log(`[migraciones] usuario de la aplicación ${usuario} listo (sin superusuario, solo datos y procedimientos)`);
}

module.exports = { asegurarUsuarioApp };
