// Casos de uso del inventario: valida lo que llega y traduce las reglas de los procedimientos a errores HTTP.
// El usuario de cada movimiento es siempre el de la sesión; nunca se toma del cuerpo de la petición.
const repo = require('./inventario.repository');
const { HttpError, parseBusinessError } = require('../../shared/http');

const MOTIVOS_ENTRADA = ['COMPRA', 'DONACIÓN', 'DEVOLUCIÓN', 'INVENTARIO INICIAL'];
const MOTIVOS_SALIDA = ['ENTREGA', 'BAJA POR VENCIMIENTO', 'BAJA POR DAÑO', 'DEVOLUCIÓN A PROVEEDOR'];
const TIPOS = ['ENTRADA', 'SALIDA', 'AJUSTE'];
const CANTIDAD_MAXIMA = 1000000;
const MAX_LINEAS = 100;
const POR_PAGINA = 25;

const ERRORES = {
  ARTICULO_NO_ENCONTRADO: 404, LOTE_NO_ENCONTRADO: 404, CLINICA_INVALIDA: 400, LOTE_REQUERIDO: 400, LOTE_VENCIDO: 400,
  ARTICULO_DUPLICADO: 409, ARTICULO_CON_MOVIMIENTOS: 409, ARTICULO_CON_EXISTENCIA: 409, ARTICULO_INACTIVO: 409,
  LOTE_DISTINTO: 409, SIN_EXISTENCIA: 409, EXISTENCIA_CAMBIO: 409, SIN_DIFERENCIA: 400,
};

const invalido = (mensaje) => new HttpError(400, { error: mensaje });

async function conReglas(operacion, duplicado = 'Ya existe un artículo con ese código o nombre') {
  try {
    return await operacion();
  } catch (err) {
    const negocio = parseBusinessError(err, Object.keys(ERRORES));
    if (negocio) throw new HttpError(ERRORES[negocio.codigo], { error: negocio.mensaje });
    if (err.code === '23505') throw new HttpError(409, { error: duplicado });
    // Bloqueo ocupado más de lock_timeout
    if (err.code === '55P03') throw new HttpError(409, { error: 'Otro usuario está registrando el mismo artículo. Intente de nuevo.' });
    throw err;
  }
}

// ---- Validaciones
function texto(valor, campo, { max = 200, requerido = false } = {}) {
  const limpio = typeof valor === 'string' ? valor.trim() : '';
  if (!limpio) {
    if (requerido) throw invalido(`${campo} es obligatorio`);
    return null;
  }
  if (limpio.length > max) throw invalido(`${campo} admite hasta ${max} caracteres`);
  return limpio;
}

function entero(valor, campo, min) {
  const n = valor === '' || valor === null || typeof valor === 'boolean' ? NaN : Number(valor);
  if (!Number.isInteger(n) || n < min || n > CANTIDAD_MAXIMA) {
    throw invalido(`${campo} debe ser un número entero entre ${min} y ${CANTIDAD_MAXIMA}`);
  }
  return n;
}

function identificador(valor, campo) {
  const n = Number(valor);
  if (!Number.isSafeInteger(n) || n <= 0) throw invalido(`${campo} no es válido`);
  return n;
}

function fecha(valor, campo) {
  if (valor === undefined || valor === null || valor === '') return null;
  const s = String(valor);
  const d = /^\d{4}-\d{2}-\d{2}$/.test(s) ? new Date(`${s}T00:00:00Z`) : new Date(NaN);
  if (Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== s) throw invalido(`${campo} no es una fecha válida`);
  return s;
}

function costo(valor) {
  if (valor === undefined || valor === null || valor === '') return null;
  const n = Number(valor);
  if (!Number.isFinite(n) || n < 0 || n > 9999999) throw invalido('El costo unitario no es válido');
  return n;
}

function motivo(valor, permitidos) {
  if (!permitidos.includes(valor)) throw invalido('Elija un motivo válido');
  return valor;
}

function lineas(valor, leer) {
  if (!Array.isArray(valor) || valor.length === 0) throw invalido('Agregue al menos un artículo');
  if (valor.length > MAX_LINEAS) throw invalido(`Registre hasta ${MAX_LINEAS} artículos a la vez`);
  return valor.map((l) => leer(l || {}));
}

// ---- Lecturas
async function catalogos() {
  const [categorias, clinicas] = await Promise.all([repo.categorias(), repo.clinicas()]);
  return { categorias, clinicas, motivosEntrada: MOTIVOS_ENTRADA, motivosSalida: MOTIVOS_SALIDA };
}

function filtrosMovimientos(q = {}) {
  const pagina = q.pagina ? entero(q.pagina, 'La página', 1) : 1;
  return {
    desde: fecha(q.desde, 'La fecha inicial'),
    hasta: fecha(q.hasta, 'La fecha final'),
    tipo: q.tipo ? motivo(q.tipo, TIPOS) : null,
    texto: texto(q.texto, 'La búsqueda'),
    limite: POR_PAGINA,
    salto: (pagina - 1) * POR_PAGINA,
  };
}

async function movimientos(q) {
  const filas = await repo.movimientos(filtrosMovimientos(q));
  const total = filas[0]?.total || 0;
  return { filas: filas.map((f) => ({ ...f, total: undefined })), total, paginas: Math.ceil(total / POR_PAGINA) };
}

// ---- Cambios
function guardarArticulo(id, b = {}, { actor }) {
  const articulo = {
    codigo: texto(b.codigo, 'El código', { max: 30, requerido: true }),
    nombre: texto(b.nombre, 'El nombre', { max: 150, requerido: true }),
    categoria: texto(b.categoria, 'La categoría', { max: 60, requerido: true }),
    unidad: texto(b.unidad, 'La unidad', { max: 30, requerido: true }),
    existenciaMinima: entero(b.existencia_minima ?? 0, 'La existencia mínima', 0),
    manejaLote: b.maneja_lote !== false,
    estado: b.estado !== false,
  };
  const idArticulo = id === null ? null : identificador(id, 'El artículo');
  return conReglas(async () => {
    // Las categorías se crean aparte: una pantalla abierta desde antes no debe revivir un nombre que ya se cambió
    if (!(await repo.existeCategoria(articulo.categoria))) throw invalido('La categoría no existe. Créela o elija otra.');
    return repo.guardarArticulo(idArticulo, articulo, actor);
  });
}

// Crea (id null) o cambia el nombre de una categoría; devuelve el nombre como quedó guardado
function guardarCategoria(id, b = {}) {
  const nombre = texto(b.nombre, 'El nombre de la categoría', { max: 60, requerido: true }).replace(/\s+/g, ' ');
  const idCategoria = id === null ? null : identificador(id, 'La categoría');
  return conReglas(async () => {
    const guardado = await repo.guardarCategoria(idCategoria, nombre);
    if (!guardado) throw new HttpError(404, { error: 'La categoría no existe' });
    return guardado;
  }, 'Ya existe una categoría con ese nombre');
}

function registrarEntrada(b = {}, sesion) {
  const movimiento = {
    motivo: motivo(b.motivo, MOTIVOS_ENTRADA),
    proveedor: texto(b.proveedor, 'El proveedor'),
    documento: texto(b.documento, 'El documento', { max: 60 }),
    observaciones: texto(b.observaciones, 'Las observaciones', { max: 500 }),
    lineas: lineas(b.lineas, (l) => ({
      id_articulo: identificador(l.id_articulo, 'El artículo'),
      lote: texto(l.lote, 'El lote', { max: 60 }),
      vence: fecha(l.vence, 'El vencimiento'),
      cantidad: entero(l.cantidad, 'La cantidad', 1),
      costo: costo(l.costo),
    })),
  };
  return conReglas(() => repo.registrarEntrada(sesion, movimiento));
}

function registrarSalida(b = {}, sesion) {
  const movimiento = {
    motivo: motivo(b.motivo, MOTIVOS_SALIDA),
    idClinica: b.id_clinica ? identificador(b.id_clinica, 'La clínica') : null,
    documento: texto(b.documento, 'El documento', { max: 60 }),
    observaciones: texto(b.observaciones, 'Las observaciones', { max: 500 }),
    lineas: lineas(b.lineas, (l) => ({
      id_lote: identificador(l.id_lote, 'El lote'),
      cantidad: entero(l.cantidad, 'La cantidad', 1),
    })),
  };
  return conReglas(() => repo.registrarSalida(sesion, movimiento));
}

function registrarAjuste(b = {}, sesion) {
  const movimiento = {
    idLote: identificador(b.id_lote, 'El lote'),
    contada: entero(b.contada, 'La cantidad contada', 0),
    // Sin tope: es la existencia actual, no algo que se escriba
    esperada: Number.isInteger(b.esperada) && b.esperada >= 0 ? b.esperada : (() => { throw invalido('Falta la existencia esperada'); })(),
    observaciones: texto(b.observaciones, 'La explicación del ajuste', { max: 500, requerido: true }),
  };
  return conReglas(() => repo.registrarAjuste(sesion, movimiento));
}

module.exports = {
  catalogos, movimientos, filtrosMovimientos, guardarArticulo, guardarCategoria, registrarEntrada, registrarSalida, registrarAjuste,
  articulos: () => repo.articulos(), existencias: () => repo.existencias(), lotes: (conAgotados) => repo.lotes(conAgotados),
};
