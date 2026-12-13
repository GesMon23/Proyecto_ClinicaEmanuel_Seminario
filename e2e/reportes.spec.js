// Reportes: el reporte de egresos lista a los pacientes egresados y se exporta a Excel.
import { test, expect } from '@playwright/test'
import { irA, vigilarErrores } from './ayudas.js'

test('reporte de egresos con datos y exportación a Excel', async ({ page }) => {
  const sinErrores = vigilarErrores(page)
  await irA(page, 'gestion-reportes', 'Egreso Reporte')
  await page.getByRole('button', { name: 'Buscar', exact: true }).first().click()

  const tabla = page.locator('table')
  await expect(tabla).toContainText('9100000004')
  await expect(tabla).toContainText('9100000005')

  const descarga = page.waitForEvent('download')
  await page.getByRole('button', { name: /Excel/i }).first().click()
  expect((await descarga).suggestedFilename()).toMatch(/\.xlsx$/i)

  sinErrores()
})
