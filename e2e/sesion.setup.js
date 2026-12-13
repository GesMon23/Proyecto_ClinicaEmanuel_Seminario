// Inicio de sesión. Corre antes que los demás flujos y guarda la sesión para que no repitan el login.
import { test as preparar, expect } from '@playwright/test'
import configuracion from './config.cjs'

const { E2E } = configuracion

preparar('iniciar sesión: rechaza una contraseña incorrecta y entra con la correcta', async ({ page }) => {
  await page.goto('/')
  await page.getByLabel('Usuario').fill(E2E.usuario)
  await page.getByLabel('Contraseña').fill('incorrecta')
  await page.getByRole('button', { name: 'Iniciar Sesión' }).click()
  await expect(page.getByText('Credenciales inválidas')).toBeVisible()
  await expect(page).toHaveURL(/\/$/)

  await page.getByLabel('Contraseña').fill(E2E.contrasenia)
  await page.getByRole('button', { name: 'Iniciar Sesión' }).click()
  await expect(page).toHaveURL(/\/layout\/dashboard/)

  await page.context().storageState({ path: 'e2e/.sesion/admin.json' })
})
