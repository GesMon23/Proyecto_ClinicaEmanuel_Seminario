// Celular con datos móviles lentos: la red se limita a una 3G (150 ms de latencia, ~1.6 Mbps) y el procesador se
// hace 4 veces más lento, como un teléfono de gama media. Las pantallas tienen que terminar de cargar y no pedir nada
// a otros sitios (la fuente va desde el propio servidor, sin Google Fonts).
// Nota: corre contra el servidor de desarrollo de Vite (un archivo por módulo), que es más lento que el sitio construido.
import { test, expect } from '@playwright/test'
import { buscar, irA, vigilarErrores } from './ayudas.js'

const RED_3G = { offline: false, latency: 150, downloadThroughput: (1.6 * 1024 * 1024) / 8, uploadThroughput: (750 * 1024) / 8 }

async function comoCelularLento(page) {
  const cdp = await page.context().newCDPSession(page)
  await cdp.send('Network.enable')
  await cdp.send('Network.emulateNetworkConditions', RED_3G)
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 })
  const externas = []
  page.on('request', (r) => { if (!['localhost', '127.0.0.1'].includes(new URL(r.url()).hostname) && !r.url().startsWith('data:')) externas.push(r.url()) })
  return externas
}

test('con red 3G y procesador lento, la consulta de pacientes carga y no se pide nada a otros sitios', async ({ page }) => {
  test.setTimeout(180_000)
  const sinErrores = vigilarErrores(page)
  const externas = await comoCelularLento(page)

  await irA(page, 'consulta-pacientes')
  await expect(page.getByPlaceholder('Número de Afiliación').first()).toBeVisible({ timeout: 60_000 })
  await buscar(page, 'Número de Afiliación', '9100000001')
  await expect(page.getByRole('heading', { name: 'ANA LUCÍA MORALES PÉREZ' })).toBeVisible({ timeout: 30_000 })

  expect(externas, 'nada se pide a otros sitios (fuentes, scripts de terceros)').toEqual([])
  sinErrores()
})
