// Inventario: existencias por lote, quién registró cada movimiento, historial fijo y validaciones de entrada.
const { test, after } = require('node:test');
const { assert, pool, tx, rechaza, usuario } = require('./helpers');
const repo = require('../src/modules/inventario/inventario.repository');
const service = require('../src/modules/inventario/inventario.service');

after(() => pool.end());

const ENTRADA = `CALL sp_inv_registrar_entrada($1, 'COMPRA', 'PROVEEDOR', 'F-1', NULL, $2, NULL)`;
const SALIDA = 'CALL sp_inv_registrar_salida($1, $2, NULL, NULL, NULL, $3, NULL)';
const AJUSTE = `CALL sp_inv_registrar_ajuste($1, $2, $3, $4, 'CONTEO DE PRUEBA', NULL)`;
const GUARDAR = `CALL sp_inv_guardar_articulo($1, $2, $3, 'UNIDAD', $4, $5, $6, 'prueba', $7)`;

let seq = 0;
async function articulo(c, { minimo = 10, manejaLote = true } = {}) {
  const codigo = `ZT-${Date.now()}-${++seq}`;
  const { rows: [r] } = await c.query(GUARDAR, [codigo.toLowerCase(), `artículo ${codigo}`, 'hemodiálisis', minimo, manejaLote, true, null]);
  return { id: r.p_id, codigo };
}
const enDias = async (c, n) => (await c.query(`SELECT to_char(CURRENT_DATE + $1::int, 'YYYY-MM-DD') AS d`, [n])).rows[0].d;
const lotesDe = async (c, id, agotados = true) => (await repo.lotes(agotados, c)).filter((l) => l.id_articulo === id);
const historial = (c, texto) => repo.movimientos({ desde: null, hasta: null, tipo: null, texto, limite: 50, salto: 0 }, c);

test('entrada y salida manuales: cambian el lote elegido y guardan qué usuario hizo cada una', async () => {
  await tx(async (c) => {
    const [quienEntra, quienSaca] = [await usuario(c), await usuario(c)];
    const a = await articulo(c);
    await c.query(ENTRADA, [quienEntra, JSON.stringify([
      { id_articulo: a.id, lote: 'l-1', vence: await enDias(c, 30), cantidad: 50, costo: 12.5 },
      { id_articulo: a.id, lote: 'L-2', vence: await enDias(c, 300), cantidad: 20 },
    ])]);
    const [l1, l2] = await lotesDe(c, a.id);
    assert.deepEqual([l1.numero, l1.existencia, l2.numero, l2.existencia], ['L-1', 50, 'L-2', 20], 'primero el que vence antes');

    await c.query(SALIDA, [quienSaca, 'ENTREGA', JSON.stringify([{ id_lote: l2.id_lote, cantidad: 5 }])]);
    assert.deepEqual((await lotesDe(c, a.id)).map((l) => l.existencia), [50, 15], 'solo baja el lote que eligió el usuario');

    const filas = await historial(c, a.codigo);
    assert.equal(filas.length, 3);
    const nombre = async (id) => (await c.query('SELECT nombre_usuario FROM tbl_usuarios WHERE id_usuario = $1', [id])).rows[0].nombre_usuario;
    const salida = filas.find((f) => f.tipo === 'SALIDA');
    assert.deepEqual([salida.nombre_usuario, salida.empleado, salida.cantidad, salida.existencia_final],
      [await nombre(quienSaca), 'PRUEBA USUARIO', -5, 15]);
    filas.filter((f) => f.tipo === 'ENTRADA').forEach((f) => assert.ok(f.nombre_usuario && f.nombre_usuario !== salida.nombre_usuario));

    const [e] = (await repo.existencias(c)).filter((x) => x.id_articulo === a.id);
    assert.deepEqual([e.disponible, e.vencida, e.por_vencer], [65, 0, 50]);
  });
});

test('una salida mayor que la existencia se rechaza completa', async () => {
  await tx(async (c) => {
    const u = await usuario(c);
    const a = await articulo(c, { manejaLote: false });
    const b = await articulo(c, { manejaLote: false });
    await c.query(ENTRADA, [u, JSON.stringify([{ id_articulo: a.id, cantidad: 10 }, { id_articulo: b.id, cantidad: 3 }])]);
    const [la] = await lotesDe(c, a.id);
    const [lb] = await lotesDe(c, b.id);
    assert.deepEqual([la.numero, la.vence], ['', null], 'sin lote ni vencimiento');
    await rechaza(c, SALIDA, [u, 'ENTREGA', JSON.stringify([{ id_lote: la.id_lote, cantidad: 4 }, { id_lote: lb.id_lote, cantidad: 4 }])],
      /SIN_EXISTENCIA: .*quedan 3 y se piden 4/);
    assert.equal((await lotesDe(c, a.id))[0].existencia, 10, 'la primera línea tampoco se descuenta');
    await rechaza(c, SALIDA, [u, 'ENTREGA', JSON.stringify([{ id_lote: la.id_lote, cantidad: 6 }, { id_lote: la.id_lote, cantidad: 6 }])],
      /SIN_EXISTENCIA/);
  });
});

test('lotes: exige número y vencimiento, no entra ni se entrega vencido, y un lote no cambia de vencimiento', async () => {
  await tx(async (c) => {
    const u = await usuario(c);
    const a = await articulo(c);
    const linea = (l) => [u, JSON.stringify([{ id_articulo: a.id, cantidad: 5, ...l }])];
    await rechaza(c, ENTRADA, linea({ lote: 'X' }), /LOTE_REQUERIDO/);
    await rechaza(c, ENTRADA, linea({ lote: 'X', vence: await enDias(c, -1) }), /LOTE_VENCIDO/);
    await c.query(ENTRADA, linea({ lote: 'X', vence: await enDias(c, 0) }));
    await rechaza(c, ENTRADA, linea({ lote: 'x', vence: await enDias(c, 9) }), /LOTE_DISTINTO/);

    const [l] = await lotesDe(c, a.id);
    assert.equal(l.vencido, false, 'el día del vencimiento todavía sirve');
    await c.query('UPDATE tbl_inv_lotes SET vence = CURRENT_DATE - 1 WHERE id_lote = $1', [l.id_lote]);
    const salida = JSON.stringify([{ id_lote: l.id_lote, cantidad: 5 }]);
    await rechaza(c, SALIDA, [u, 'ENTREGA', salida], /LOTE_VENCIDO/);
    await c.query(SALIDA, [u, 'BAJA POR VENCIMIENTO', salida]);
    assert.deepEqual(await lotesDe(c, a.id, false), [], 'un lote en cero ya no se ofrece para salidas');
  });
});

test('ajuste: deja la existencia contada, y se rechaza si cambió durante el conteo', async () => {
  await tx(async (c) => {
    const u = await usuario(c);
    const a = await articulo(c, { manejaLote: false });
    await c.query(ENTRADA, [u, JSON.stringify([{ id_articulo: a.id, cantidad: 10 }])]);
    const [l] = await lotesDe(c, a.id);
    await rechaza(c, AJUSTE, [u, l.id_lote, 7, 9], /EXISTENCIA_CAMBIO/);
    await rechaza(c, AJUSTE, [u, l.id_lote, 10, 10], /SIN_DIFERENCIA/);
    await c.query(AJUSTE, [u, l.id_lote, 7, 10]);
    const [f] = (await historial(c, a.codigo)).filter((x) => x.tipo === 'AJUSTE');
    assert.deepEqual([f.cantidad, f.existencia_final], [-3, 7]);
  });
});

test('los movimientos no se editan ni se borran', async () => {
  await tx(async (c) => {
    const u = await usuario(c);
    const a = await articulo(c, { manejaLote: false });
    await c.query(ENTRADA, [u, JSON.stringify([{ id_articulo: a.id, cantidad: 1 }])]);
    await rechaza(c, 'DELETE FROM tbl_inv_movimiento_detalle', [], /HISTORIAL_FIJO/);
    await rechaza(c, 'UPDATE tbl_inv_movimiento_detalle SET cantidad = 99', [], /HISTORIAL_FIJO/);
    await rechaza(c, 'DELETE FROM tbl_inv_movimientos', [], /HISTORIAL_FIJO/);
    await rechaza(c, 'UPDATE tbl_inv_movimientos SET id_usuario = id_usuario', [], /HISTORIAL_FIJO/);
  });
});

test('artículos: sin duplicados, y con existencia no se desactivan ni cambian el manejo de lote', async () => {
  await tx(async (c) => {
    const u = await usuario(c);
    const a = await articulo(c, { manejaLote: false });
    await rechaza(c, GUARDAR, [a.codigo, 'OTRO NOMBRE', 'OTROS', 0, true, true, null], /ARTICULO_DUPLICADO/);
    await c.query(ENTRADA, [u, JSON.stringify([{ id_articulo: a.id, cantidad: 1 }])]);
    await rechaza(c, GUARDAR, [a.codigo, 'N', 'OTROS', 0, false, false, a.id], /ARTICULO_CON_EXISTENCIA/);
    await rechaza(c, GUARDAR, [a.codigo, 'N', 'OTROS', 0, true, true, a.id], /ARTICULO_CON_MOVIMIENTOS/);
    await c.query(GUARDAR, [a.codigo, `n ${a.codigo}`, 'categoría nueva zt', 5, false, true, a.id]);
    assert.equal((await repo.articulos(c)).find((x) => x.id_articulo === a.id).categoria, 'CATEGORÍA NUEVA ZT');
  });
});

test('categorías: se crean y renombran en mayúsculas, sin duplicados, y sus artículos siguen el cambio', async () => {
  await tx(async (c) => {
    const nombre = `zt categoría ${Date.now()}`;
    assert.equal(await repo.guardarCategoria(null, nombre, c), nombre.toUpperCase());
    const buscar = async (n) => (await repo.categorias(c)).find((x) => x.nombre === n.toUpperCase());
    const { id_categoria: id, articulos } = await buscar(nombre);
    assert.equal(articulos, 0);
    await rechaza(c, 'INSERT INTO tbl_inv_categorias (nombre) VALUES ($1)', [nombre.toUpperCase()], (e) => e.code === '23505');

    const { rows: [a] } = await c.query(GUARDAR, [`ZT-${Date.now()}`, `ZT ${nombre}`, nombre, 0, true, true, null]);
    await repo.guardarCategoria(id, `${nombre} b`, c);
    assert.equal((await buscar(`${nombre} b`)).articulos, 1);
    assert.equal((await repo.articulos(c)).find((x) => x.id_articulo === a.p_id).categoria, `${nombre} b`.toUpperCase());
    assert.equal(await repo.existeCategoria(nombre, c), false, 'el nombre anterior ya no existe');
    assert.equal(await repo.guardarCategoria(987654321, 'X', c), undefined, 'categoría inexistente');
  });
});

test('servicio: datos inválidos responden 400 sin llegar a la base', () => {
  const sesion = { idUsuario: 1, actor: 'prueba' };
  const con400 = (fn, patron) => assert.throws(fn, (e) => e.status === 400 && patron.test(e.body.error));
  const linea = { id_articulo: 1, cantidad: 1 };
  con400(() => service.registrarEntrada({ motivo: 'COMPRA', lineas: [] }, sesion), /al menos un artículo/);
  con400(() => service.registrarEntrada({ motivo: 'ROBO', lineas: [linea] }, sesion), /motivo/);
  for (const cantidad of [0, -1, 1.5, '', null, 'x', true]) {
    con400(() => service.registrarEntrada({ motivo: 'COMPRA', lineas: [{ ...linea, cantidad }] }, sesion), /cantidad/i);
  }
  con400(() => service.registrarEntrada({ motivo: 'COMPRA', lineas: [{ ...linea, vence: '2027-02-31' }] }, sesion), /fecha válida/);
  con400(() => service.registrarSalida({ motivo: 'ENTREGA', lineas: [{ id_lote: 'x', cantidad: 1 }] }, sesion), /lote/i);
  con400(() => service.registrarAjuste({ id_lote: 1, contada: 1, esperada: 2 }, sesion), /explicación/);
  con400(() => service.guardarArticulo(null, { codigo: 'A' }, sesion), /nombre/);
  con400(() => service.guardarCategoria(null, { nombre: '  ' }), /obligatorio/);
});
