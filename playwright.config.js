import { defineConfig } from '@playwright/test'
import configuracion from './e2e/config.cjs'

// Pruebas de navegador de los flujos principales (carpeta e2e/). Ver e2e/README.md.
// Levantan su propio backend y frontend contra la base de pruebas (nunca la de desarrollo).
const { E2E } = configuracion
const enCI = Boolean(process.env.CI)
const sitio = `http://localhost:${E2E.puertoFrontend}`
const api = `http://localhost:${E2E.puertoBackend}`

export default defineConfig({
  testDir: 'e2e',
  // Los flujos comparten la base (un turno creado se llama después): uno a la vez y en orden
  workers: 1,
  fullyParallel: false,
  retries: enCI ? 1 : 0,
  forbidOnly: enCI,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  reporter: enCI ? [['list'], ['html', { open: 'never' }]] : [['list']],
  use: {
    baseURL: sitio,
    // Localmente se usa Edge si está instalado (E2E_NAVEGADOR=msedge); en CI, el Chromium de Playwright
    channel: process.env.E2E_NAVEGADOR || undefined,
    viewport: { width: 1366, height: 900 },
    locale: 'es-GT',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'sesion', testMatch: /sesion\.setup\.js/ },
    {
      name: 'flujos',
      testMatch: /\.spec\.js/,
      dependencies: ['sesion'],
      use: { storageState: 'e2e/.sesion/admin.json' },
    },
  ],
  webServer: [
    {
      command: 'node server.js',
      cwd: 'backend',
      url: `${api}/api/health`,
      env: { PORT: String(E2E.puertoBackend), PGDATABASE: E2E.baseDatos, NODE_ENV: 'test', CORS_ORIGENES: sitio },
      reuseExistingServer: false,
      timeout: 60_000,
    },
    {
      command: `npx vite --port ${E2E.puertoFrontend} --strictPort`,
      url: sitio,
      env: { API_DESTINO: api },
      reuseExistingServer: false,
      timeout: 120_000,
    },
  ],
})
