// Consulta de pacientes: buscar por afiliación, ver sus pestañas y descargar el carné.
import { test, expect } from '@playwright/test'
import { buscar, irA, vigilarErrores } from './ayudas.js'

test('buscar un paciente y revisar sus turnos, faltas y carné', async ({ page }) => {
  const sinErrores = vigilarErrores(page)
  await irA(page, 'consulta-pacientes')
  await buscar(page, 'Número de Afiliación', '9100000001')

  await expect(page.getByRole('heading', { name: 'ANA LUCÍA MORALES PÉREZ' })).toBeVisible()

  await page.getByRole('tab', { name: 'Turnos', exact: true }).click()
  await expect(page.locator('table tbody tr').first()).toBeVisible()
  await expect(page.locator('table')).toContainText('HEMODIÁLISIS')

  await page.getByRole('tab', { name: 'Faltistas', exact: true }).click()
  await expect(page.locator('table')).toContainText('PACIENTE HOSPITALIZADO')

  const descarga = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Descargar Carnet' }).click()
  expect((await descarga).suggestedFilename()).toMatch(/\.pdf$/i)

  sinErrores()
})

test('un número de afiliación inexistente no muestra paciente', async ({ page }) => {
  await irA(page, 'consulta-pacientes')
  await buscar(page, 'Número de Afiliación', '9199999999')
  await expect(page.getByRole('button', { name: 'Descargar Carnet' })).toHaveCount(0)
})
