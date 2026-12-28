// Inventario: crear un artículo, registrar su entrada y su salida a mano, y ver en el historial quién hizo cada una.
import { test, expect } from '@playwright/test'
import { irA, vigilarErrores, ymd } from './ayudas.js'

test('entrada, salida y ajuste manuales con el usuario que los registró', async ({ page }) => {
  const sinErrores = vigilarErrores(page)
  // Los movimientos no se pueden borrar: cada corrida usa un artículo nuevo
  const codigo = `E2E-${Date.now()}`
  const articulo = `DIALIZADOR ${codigo}`
  const cerrarAviso = async (titulo) => {
    await expect(page.getByRole('heading', { name: titulo })).toBeVisible()
    await page.getByRole('button', { name: 'Cerrar', exact: true }).click()
  }
  const fila = (tabla, texto) => page.getByRole('table', { name: tabla }).getByRole('row').filter({ hasText: texto })

  await irA(page, 'inventario', 'Artículos')
  const categoria = `CATEGORÍA ${codigo}`
  await page.getByLabel('Nueva categoría').fill(categoria)
  await page.getByRole('button', { name: 'Crear categoría' }).click()
  await expect(page.getByText(`Categoría ${categoria} guardada.`)).toBeVisible()
  await expect(page.getByLabel('Categoría', { exact: true })).toHaveValue(categoria)
  await page.getByLabel('Nueva categoría').fill(categoria)
  await page.getByRole('button', { name: 'Crear categoría' }).click()
  await expect(page.getByRole('alert')).toContainText('Ya existe una categoría con ese nombre')
  await page.getByRole('button', { name: `Cambiar nombre de ${categoria}` }).click()
  await page.getByLabel(`Nuevo nombre de ${categoria}`).fill(`${categoria} B`)
  await page.getByRole('button', { name: 'Guardar nombre' }).click()
  await expect(page.getByLabel('Categoría', { exact: true })).toHaveValue(`${categoria} B`)

  await page.getByLabel('Código').fill(codigo)
  await page.getByLabel('Nombre', { exact: true }).fill(articulo)
  await page.getByLabel('Unidad').fill('UNIDAD')
  await page.getByLabel('Existencia mínima').fill('10')
  await page.getByRole('button', { name: 'Guardar artículo' }).click()
  await cerrarAviso('Artículo guardado')
  await expect(fila('Artículos', codigo)).toContainText(`${categoria} B`)

  await page.getByRole('button', { name: 'Entradas', exact: true }).click()
  await page.getByLabel('Artículo', { exact: true }).selectOption({ label: `${codigo} - ${articulo}` })
  await page.getByLabel('Cantidad (UNIDAD)').fill('12')
  await page.getByLabel('Número de lote').fill('L-100')
  await page.getByLabel('Vencimiento').fill(ymd(new Date(Date.now() + 200 * 864e5)))
  await page.getByRole('button', { name: 'Agregar a la lista' }).click()
  await expect(page.getByText('Quedará registrado a nombre de e2eadmin.')).toBeVisible()
  await page.getByRole('button', { name: 'Registrar entrada' }).click()
  await cerrarAviso('Entrada registrada')

  await page.getByRole('button', { name: 'Salidas', exact: true }).click()
  await page.getByLabel('Artículo', { exact: true }).selectOption({ label: `${codigo} - ${articulo}` })
  await page.getByLabel('Cantidad (UNIDAD)').fill('13')
  await page.getByRole('button', { name: 'Agregar a la lista' }).click()
  await expect(page.getByRole('alert')).toContainText('Solo quedan 12')
  await page.getByLabel('Cantidad (UNIDAD)').fill('5')
  await page.getByRole('button', { name: 'Agregar a la lista' }).click()
  await page.getByRole('button', { name: 'Registrar salida' }).click()
  await cerrarAviso('Salida registrada')

  await page.getByRole('button', { name: 'Existencias', exact: true }).click()
  await expect(fila('Existencias', codigo)).toContainText('Bajo el mínimo')

  await page.getByRole('button', { name: 'Conteo físico', exact: true }).click()
  await page.getByLabel('Artículo', { exact: true }).selectOption({ label: `${codigo} - ${articulo}` })
  await page.getByLabel('Cantidad contada').fill('6')
  await page.getByLabel('Explicación').fill('UNO DAÑADO')
  await expect(page.getByText('Se restarán 1 (de 7 a 6).')).toBeVisible()
  await page.getByRole('button', { name: 'Registrar ajuste' }).click()
  await cerrarAviso('Ajuste registrado')

  await page.getByRole('button', { name: 'Movimientos', exact: true }).click()
  await page.getByLabel('Artículo, lote o usuario').fill(codigo)
  await page.getByRole('button', { name: 'Buscar', exact: true }).click()
  for (const [tipo, cantidad] of [['Entrada', '+12'], ['Salida', '-5'], ['Ajuste', '-1']]) {
    const movimiento = fila('Movimientos', articulo).filter({ hasText: tipo })
    await expect(movimiento).toHaveCount(1)
    await expect(movimiento).toContainText('e2eadmin')
    await expect(movimiento).toContainText(cantidad)
  }

  sinErrores()
})
