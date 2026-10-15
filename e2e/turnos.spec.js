// Turnos: crear un turno desde el calendario y llamar al siguiente paciente con la pantalla de TV abierta en otro equipo.
import { test, expect } from '@playwright/test'
import { buscar, irA, proximoDiaHabil, vigilarErrores, ymd } from './ayudas.js'

test('crear un turno para un paciente', async ({ page }) => {
  const sinErrores = vigilarErrores(page)
  await irA(page, 'turnos', 'Crear')
  await buscar(page, 'Número de Afiliación', '9100000002')
  await expect(page.getByText('CARLOS ENRIQUE LÓPEZ GARCÍA')).toBeVisible()

  await page.locator('select').filter({ hasText: 'Seleccione una clínica' }).selectOption('PSICOLOGÍA')
  const dia = proximoDiaHabil()
  // FullCalendar muestra el mes actual; si el día cae en el siguiente, se avanza
  if (dia.getMonth() !== new Date().getMonth()) await page.locator('.fc-next-button').click()
  await page.locator(`td.fc-daygrid-day[data-date="${ymd(dia)}"]`).click()
  await page.getByRole('button', { name: 'Aceptar', exact: true }).click()

  await expect(page.getByText('Turno creado exitosamente')).toBeVisible()
  sinErrores()
})

test('llamar un turno: la TV de otro equipo lo muestra y lo anuncia por voz', async ({ page, browser }) => {
  const sinErrores = vigilarErrores(page)

  // "Equipo" de la TV: sin sesión y con la voz reemplazada por un registro de lo que se dice
  const tvContexto = await browser.newContext({ storageState: { cookies: [], origins: [] } })
  await tvContexto.addInitScript(() => {
    window.__dicho = []
    window.speechSynthesis.speak = (u) => window.__dicho.push(u.text)
  })
  const tv = await tvContexto.newPage()
  await tv.goto('/turnos-tv')
  await expect(tv.getByText(/En vivo/)).toBeVisible()
  await tv.mouse.click(600, 400) // el primer toque habilita la voz
  const dicho = () => tv.evaluate(() => window.__dicho)

  await irA(page, 'turnos', 'Llamado')
  await page.getByRole('button', { name: 'HEMODIÁLISIS' }).click()
  await page.getByRole('button', { name: 'Llamar', exact: true }).click()

  await expect.poll(async () => (await dicho()).find((t) => t.includes('pasar a clínica HEMODIÁLISIS')), { timeout: 15_000 }).toBeTruthy()
  const anuncio = (await dicho()).find((t) => t.includes('pasar a clínica HEMODIÁLISIS'))
  const paciente = anuncio.replace(/ pasar a clínica.*$/, '').trim()
  expect(paciente).not.toBe('')
  await expect(tv.getByText(paciente).first()).toBeVisible()

  // Cierra el aviso de éxito y finaliza la atención
  const cerrar = page.getByRole('button', { name: 'Cerrar', exact: true })
  if (await cerrar.count()) await cerrar.first().click()
  await page.getByRole('button', { name: 'Finalizar', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Finalizar', exact: true })).toBeDisabled()

  await tvContexto.close()
  sinErrores()
})
