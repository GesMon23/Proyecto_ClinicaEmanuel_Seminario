// Acceso a datos del inventario. Los cambios pasan por procedimientos (migración 016), que bloquean y validan la
// existencia; las lecturas reciben el cliente como último parámetro para poder probarse dentro de una transacción.
const { pool, runWithUser, callProcedure } = require('../../shared/database');

const DIAS_POR_VENCER = 60;

const filas = async (c, sql, valores) => (await c.query(sql, valores)).rows;

// ---- Lecturas
const categorias = (c = pool) => filas(c, `
  SELECT cat.id_categoria, cat.nombre, count(a.id_articulo)::int AS articulos
  FROM public.tbl_inv_categorias cat LEFT JOIN public.tbl_inv_articulos a USING (id_categoria)
  GROUP BY cat.id_categoria ORDER BY cat.nombre`);
const existeCategoria = async (nombre, c = pool) =>
  (await filas(c, 'SELECT 1 FROM public.tbl_inv_categorias WHERE nombre = upper(trim($1))', [nombre])).length > 0;
const clinicas = (c = pool) => filas(c, 'SELECT id_clinica, descripcion FROM public.tbl_clinica WHERE estado ORDER BY descripcion');

const articulos = (c = pool) => filas(c, `
  SELECT a.id_articulo, a.codigo, a.nombre, cat.nombre AS categoria, a.unidad, a.existencia_minima, a.maneja_lote, a.estado
  FROM public.tbl_inv_articulos a JOIN public.tbl_inv_categorias cat USING (id_categoria)
  ORDER BY a.nombre`);

// Un renglón por artículo activo. disponible: lo que no ha vencido, que es lo que se compara con el mínimo.
const existencias = (c = pool) => filas(c, `
  SELECT a.id_articulo, a.codigo, a.nombre, cat.nombre AS categoria, a.unidad, a.existencia_minima,
         COALESCE(sum(l.existencia) FILTER (WHERE l.vence IS NULL OR l.vence >= CURRENT_DATE), 0)::int AS disponible,
         COALESCE(sum(l.existencia) FILTER (WHERE l.vence < CURRENT_DATE), 0)::int AS vencida,
         COALESCE(sum(l.existencia) FILTER (WHERE l.vence BETWEEN CURRENT_DATE AND CURRENT_DATE + $1::int), 0)::int AS por_vencer,
         to_char(min(l.vence) FILTER (WHERE l.vence >= CURRENT_DATE), 'YYYY-MM-DD') AS proximo_vencimiento
  FROM public.tbl_inv_articulos a
  JOIN public.tbl_inv_categorias cat USING (id_categoria)
  LEFT JOIN public.tbl_inv_lotes l ON l.id_articulo = a.id_articulo AND l.existencia > 0
  WHERE a.estado
  GROUP BY a.id_articulo, cat.nombre
  ORDER BY a.nombre`, [DIAS_POR_VENCER]);

// Lotes de los artículos activos, primero el que vence antes. Con conAgotados entran los que están en cero (ajustes).
const lotes = (conAgotados, c = pool) => filas(c, `
  SELECT l.id_lote, l.id_articulo, a.codigo, a.nombre, a.unidad, l.numero, to_char(l.vence, 'YYYY-MM-DD') AS vence,
         l.existencia, COALESCE(l.vence < CURRENT_DATE, false) AS vencido
  FROM public.tbl_inv_lotes l JOIN public.tbl_inv_articulos a USING (id_articulo)
  WHERE a.estado AND ($1 OR l.existencia > 0)
  ORDER BY a.nombre, l.vence NULLS LAST, l.numero`, [conAgotados]);

// Historial: un renglón por artículo movido, con el usuario que lo registró. count(*) OVER () trae el total de la búsqueda.
const movimientos = ({ desde, hasta, tipo, texto, limite, salto }, c = pool) => filas(c, `
  SELECT m.id_movimiento, d.id_detalle, m.fecha, m.tipo, m.motivo, a.codigo, a.nombre, a.unidad, l.numero AS lote,
         d.cantidad, d.existencia_final, d.costo_unitario, m.proveedor, m.documento, cl.descripcion AS destino, m.observaciones,
         u.nombre_usuario, trim(concat_ws(' ', e.primer_nombre, e.primer_apellido)) AS empleado,
         (count(*) OVER ())::int AS total
  FROM public.tbl_inv_movimientos m
  JOIN public.tbl_inv_movimiento_detalle d USING (id_movimiento)
  JOIN public.tbl_inv_lotes l USING (id_lote)
  JOIN public.tbl_inv_articulos a USING (id_articulo)
  JOIN public.tbl_usuarios u ON u.id_usuario = m.id_usuario
  LEFT JOIN public.tbl_empleados e ON e.id_empleado = u.id_empleado
  LEFT JOIN public.tbl_clinica cl ON cl.id_clinica = m.id_clinica
  WHERE ($1::date IS NULL OR m.fecha >= $1::date)
    AND ($2::date IS NULL OR m.fecha < $2::date + 1)
    AND ($3::text IS NULL OR m.tipo = $3)
    AND ($4::text IS NULL OR strpos(upper(concat_ws(' ', a.codigo, a.nombre, l.numero, u.nombre_usuario,
          e.primer_nombre, e.primer_apellido)), upper($4)) > 0)
  ORDER BY m.fecha DESC, m.id_movimiento DESC, d.id_detalle
  LIMIT $5 OFFSET $6`, [desde, hasta, tipo, texto, limite, salto]);

// ---- Cambios (cada uno en su transacción)
// Devuelve el nombre guardado, o undefined si la categoría que se edita no existe
const guardarCategoria = async (id, nombre, c = pool) => (await filas(c, id === null
  ? 'INSERT INTO public.tbl_inv_categorias (nombre) VALUES (upper($1)) RETURNING nombre'
  : 'UPDATE public.tbl_inv_categorias SET nombre = upper($1) WHERE id_categoria = $2 RETURNING nombre',
id === null ? [nombre] : [nombre, id]))[0]?.nombre;

const guardarArticulo = (id, a, actor) => runWithUser(actor, async (c) => (await callProcedure(c, 'public.sp_inv_guardar_articulo',
  [a.codigo, a.nombre, a.categoria, a.unidad, a.existenciaMinima, a.manejaLote, a.estado, actor, id])).rows[0].p_id);

const registrar = (actor, procedimiento, valores) => runWithUser(actor, async (c) =>
  (await callProcedure(c, `public.${procedimiento}`, [...valores, null])).rows[0].p_id_movimiento);

const registrarEntrada = ({ idUsuario, actor }, m) => registrar(actor, 'sp_inv_registrar_entrada',
  [idUsuario, m.motivo, m.proveedor, m.documento, m.observaciones, JSON.stringify(m.lineas)]);
const registrarSalida = ({ idUsuario, actor }, m) => registrar(actor, 'sp_inv_registrar_salida',
  [idUsuario, m.motivo, m.idClinica, m.documento, m.observaciones, JSON.stringify(m.lineas)]);
const registrarAjuste = ({ idUsuario, actor }, m) => registrar(actor, 'sp_inv_registrar_ajuste',
  [idUsuario, m.idLote, m.contada, m.esperada, m.observaciones]);

module.exports = {
  categorias, existeCategoria, guardarCategoria, clinicas, articulos, existencias, lotes, movimientos,
  guardarArticulo, registrarEntrada, registrarSalida, registrarAjuste,
};
