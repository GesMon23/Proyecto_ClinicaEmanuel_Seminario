// Laboratorios: registrar resultados de un paciente y encontrarlos en la consulta.
import { test, expect } from '@playwright/test'
import { buscar, irA, vigilarErrores, ymd } from './ayudas.js'

test('registrar un laboratorio y verlo en la consulta', async ({ page }) => {
  const sinErrores = vigilarErrores(page)
  const observacion = `REGISTRO E2E ${Date.now()}`
  const ayer = new Date(Date.now() - 864e5)

  await irA(page, 'gestion-laboratorios', 'Registro de Laboratorio')
  await buscar(page, 'Ingrese número de afiliación', '9100000008')
  await page.getByLabel('Examen realizado').selectOption('Sí')
  await page.getByLabel('Fecha de laboratorio').fill(ymd(ayer))
  await page.getByLabel('Periodicidad').selectOption('2')
  await page.getByLabel('Potasio').fill('4.9')
  await page.getByLabel('Infección de acceso').fill('NO')
  await page.getByLabel('Complicación de acceso').fill('NO')
  await page.getByLabel('Virología').fill('NEGATIVO')
  await page.getByLabel('Antígeno Hepatitis C').selectOption('Negativo')
  await page.getByLabel('Antígeno de superficie').selectOption('Negativo')
  await page.getByLabel('HIV').selectOption('Negativo')
  await page.getByLabel('Observación').fill(observacion)

  const guardado = page.waitForResponse((r) => r.url().includes('/laboratorios') && r.request().method() === 'POST')
  await page.getByRole('button', { name: 'Guardar resultados' }).click()
  expect((await guardado).status()).toBe(201)

  await irA(page, 'gestion-laboratorios', 'Consulta de Laboratorio')
  await page.getByRole('button', { name: 'Buscar', exact: true }).first().click()
  await expect(page.locator('table tbody tr').first()).toBeVisible()
  await page.getByRole('button', { name: 'Ver detalle' }).first().click()
  const detalle = page.locator('.fixed.inset-0').filter({ hasText: 'Detalle de Laboratorio' }).last()
  await expect(detalle).toContainText(observacion)
  await expect(detalle).toContainText('4.9')

  sinErrores()
})
