// Valores compartidos por la preparación de la base y por Playwright.
// Puertos propios (3100/3101) para no chocar con el entorno de desarrollo (3000/3001).
const E2E = {
  baseDatos: process.env.E2E_PGDATABASE || 'db_clinica_e2e',
  usuario: 'e2eadmin',
  contrasenia: 'Pruebas#E2e2026', // solo existe en la base de pruebas
  puertoFrontend: 3100,
  puertoBackend: 3101,
};

module.exports = { E2E };
