// Reglas y llamadas del módulo Inventario (sin React). Quién registra cada movimiento lo pone el servidor con la sesión.
import api from '@/config/api';
import { formatearFecha, formatearFechaHora } from '@/utils/fechas';

export const mensajeDeError = (e, porDefecto) => e?.response?.data?.error || porDefecto;

// dd/mm/aaaa
export const fecha = (v) => formatearFecha(v).replaceAll('-', '/');
export const fechaHora = (v) => formatearFechaHora(v).replaceAll('-', '/');

// 'BAJA POR DAÑO' -> 'Baja por daño'
export const legible = (s) => (s ? s.charAt(0) + s.slice(1).toLowerCase() : '');

const contiene = (campos, texto) => {
  const buscado = texto.trim().toUpperCase();
  return !buscado || campos.some((c) => String(c ?? '').toUpperCase().includes(buscado));
};

// ---- Existencias
export const ALERTAS = {
  agotado: 'Agotado',
  minimo: 'Bajo el mínimo',
  vencida: 'Con lotes vencidos',
  porVencer: 'Por vencer (60 días)',
};

// Alertas de un artículo. Lo vencido no cuenta como disponible.
export function alertasDe(a) {
  const alertas = [];
  if (a.disponible === 0) alertas.push('agotado');
  else if (a.disponible < a.existencia_minima) alertas.push('minimo');
  if (a.vencida > 0) alertas.push('vencida');
  if (a.por_vencer > 0) alertas.push('porVencer');
  return alertas;
}

export const filtrarExistencias = (articulos, texto, alerta) => articulos.filter((a) =>
  contiene([a.codigo, a.nombre, a.categoria], texto) && (!alerta || alertasDe(a).includes(alerta)));

export const filtrarArticulos = (articulos, texto) => articulos.filter((a) => contiene([a.codigo, a.nombre, a.categoria], texto));

// ---- Artículos
export const ARTICULO_VACIO = {
  codigo: '', nombre: '', categoria: '', unidad: '', existencia_minima: '0', maneja_lote: true, estado: true,
};

// ---- Líneas de entradas y salidas: devuelven el texto del error o ''
const enteroPositivo = (v) => /^\d+$/.test(String(v)) && Number(v) > 0;

export function errorDeEntrada(articulo, linea) {
  if (!articulo) return 'Elija un artículo.';
  if (articulo.maneja_lote && (!linea.lote.trim() || !linea.vence)) return 'Indique el número de lote y el vencimiento.';
  if (!enteroPositivo(linea.cantidad)) return 'La cantidad debe ser un número entero mayor que cero.';
  return '';
}

export function errorDeSalida(lote, cantidad, lineas, motivo) {
  if (!lote) return 'Elija el artículo y el lote.';
  if (lote.vencido && motivo === 'ENTREGA') return 'El lote está vencido: solo puede salir como baja o devolución.';
  if (!enteroPositivo(cantidad)) return 'La cantidad debe ser un número entero mayor que cero.';
  if (lineas.some((l) => l.lote.id_lote === lote.id_lote)) return 'Ese lote ya está en la lista. Quítelo para cambiar la cantidad.';
  if (Number(cantidad) > lote.existencia) return `Solo quedan ${lote.existencia} en ese lote.`;
  return '';
}

export const textoDeLote = (l) => [
  l.numero ? `Lote ${l.numero}` : 'Sin lote',
  l.vence && `${l.vencido ? 'VENCIDO' : 'vence'} ${fecha(l.vence)}`,
  `quedan ${l.existencia}`,
].filter(Boolean).join(' · ');

// Artículos que aparecen en una lista de lotes, sin repetir y en el mismo orden
export const articulosDeLotes = (lotes) => [...new Map(lotes.map((l) => [l.id_articulo, l])).values()];

// ---- Servidor
const leer = async (ruta, params) => (await api.get(`/inventario/${ruta}`, { params })).data;

export const cargarCatalogos = () => leer('catalogos');
export const cargarExistencias = () => leer('existencias');
export const cargarArticulos = () => leer('articulos');
export const cargarLotes = () => leer('lotes');
export const cargarLotesConAgotados = () => leer('lotes', { agotados: 1 });
export const cargarMovimientos = (filtros, pagina) =>
  leer('movimientos', { ...Object.fromEntries(Object.entries(filtros).filter(([, v]) => v)), pagina });

export const guardarArticulo = (id, form) => (id
  ? api.put(`/inventario/articulos/${id}`, form)
  : api.post('/inventario/articulos', form));

// Devuelve el nombre como quedó guardado
export const guardarCategoria = async (id, nombre) => (await (id
  ? api.put(`/inventario/categorias/${id}`, { nombre })
  : api.post('/inventario/categorias', { nombre }))).data.nombre;

export const registrarEntrada = (datos, lineas) => api.post('/inventario/entradas', {
  ...datos,
  lineas: lineas.map((l) => ({
    id_articulo: l.articulo.id_articulo, lote: l.lote, vence: l.vence, cantidad: Number(l.cantidad), costo: l.costo,
  })),
});

export const registrarSalida = (datos, lineas) => api.post('/inventario/salidas', {
  ...datos,
  lineas: lineas.map((l) => ({ id_lote: l.lote.id_lote, cantidad: Number(l.cantidad) })),
});

// esperada: la existencia que se vio en pantalla; el servidor rechaza el ajuste si cambió mientras se contaba
export const registrarAjuste = (lote, contada, observaciones) => api.post('/inventario/ajustes', {
  id_lote: lote.id_lote, contada: Number(contada), esperada: lote.existencia, observaciones,
});
