const { Pool } = require('pg');

// Único pool compartido en toda la app
// Las credenciales salen SIEMPRE de variables de entorno (ver .env.example); sin ellas no arranca.
// El host por defecto es PostgreSQL del host visto desde Docker (bridge)
const faltantes = ['PGDATABASE', 'PGUSER', 'PGPASSWORD'].filter((v) => !process.env[v]);
if (faltantes.length) {
  throw new Error(`Faltan variables de entorno de la base de datos: ${faltantes.join(', ')}`);
}
if (!!process.env.PGAPP_USER !== !!process.env.PGAPP_PASSWORD) {
  throw new Error('PGAPP_USER y PGAPP_PASSWORD van juntos: defina las dos o ninguna');
}

const ssl =
  process.env.PGSSLMODE && process.env.PGSSLMODE.toLowerCase() !== 'disable'
    ? { rejectUnauthorized: false }
    : false;

function crearPool({ user, password, max, statementTimeout }) {
  return new Pool({
    // Tiempo máximo por consulta: PostgreSQL la cancela (código 57014) y la API responde un mensaje claro
    ...(statementTimeout ? { statement_timeout: statementTimeout } : {}),
    host: process.env.PGHOST || '172.17.0.1',
    database: process.env.PGDATABASE,
    user,
    password,
    port: process.env.PGPORT ? Number(process.env.PGPORT) : 5432,
    max,
    idleTimeoutMillis: 30000,
    // Si todas las conexiones están ocupadas, una petición espera turno hasta 10 s y luego falla, en lugar de colgarse
    connectionTimeoutMillis: 10000,
    ssl,
  });
}

// La aplicación se conecta con el usuario limitado (PGAPP_USER: solo lee y escribe datos y ejecuta procedimientos)
// cuando está definido; si no, con el dueño de la base (desarrollo y entornos que aún no lo configuran)
const pool = crearPool({
  user: process.env.PGAPP_USER || process.env.PGUSER,
  password: process.env.PGAPP_PASSWORD || process.env.PGPASSWORD,
  max: process.env.PGPOOL_MAX ? Number(process.env.PGPOOL_MAX) : 10,
  // 30 s por omisión: una consulta trabada no deja ocupada una conexión del pool por minutos
  statementTimeout: Number(process.env.PG_STATEMENT_TIMEOUT_MS) || 30000,
});

// Una conexión inactiva que se cae (PostgreSQL se reinició) emite 'error' en el pool: sin este manejador tumbaría el
// proceso. El pool la descarta y abre otra en la siguiente consulta.
pool.on('error', (err) => console.error('[bd] conexión inactiva perdida:', err.message));

// Las migraciones cambian el esquema: siempre con el dueño (PGUSER), en una sola conexión y sin tiempo máximo
const crearPoolDueno = () => crearPool({ user: process.env.PGUSER, password: process.env.PGPASSWORD, max: 1 });

module.exports = pool;
module.exports.crearPoolDueno = crearPoolDueno;
