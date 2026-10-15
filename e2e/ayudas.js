// Acciones comunes de los flujos e2e.
import { expect } from '@playwright/test'

// Abre un módulo (/layout/<modulo>) y, si se indica, una de sus pestañas
export async function irA(page, modulo, pestana) {
  await page.goto(`/layout/${modulo}`)
  if (pestana) await page.getByRole('button', { name: pestana, exact: true }).click()
}

// Escribe en el buscador indicado y presiona "Buscar"
export async function buscar(page, placeholder, valor) {
  await page.getByPlaceholder(placeholder).first().fill(valor)
  await page.getByRole('button', { name: 'Buscar', exact: true }).first().click()
}

// Falla la prueba si la página lanza un error de JavaScript o el backend responde 5xx
export function vigilarErrores(page) {
  const errores = []
  page.on('pageerror', (e) => errores.push(`JS: ${e.message}`))
  page.on('response', (r) => {
    if (r.url().includes('/api/') && r.status() >= 500) errores.push(`${r.status()} ${new URL(r.url()).pathname}`)
  })
  return () => expect(errores, 'errores durante el flujo').toEqual([])
}

// Fecha local YYYY-MM-DD
export const ymd = (fecha) => [fecha.getFullYear(), String(fecha.getMonth() + 1).padStart(2, '0'), String(fecha.getDate()).padStart(2, '0')].join('-')

// Próximo día hábil del calendario de turnos (mañana o después, nunca domingo)
export function proximoDiaHabil(desde = new Date()) {
  const dia = new Date(desde)
  dia.setDate(dia.getDate() + 1)
  if (dia.getDay() === 0) dia.setDate(dia.getDate() + 1)
  return dia
}
