import React, { useDeferredValue, useRef, useState } from 'react';
import CustomModal from '@/components/CustomModal';
import { BOTON_LIMPIAR, BOTON_PRINCIPAL } from '@/constants/botones';
import { useAviso } from '@/hooks/useAviso';
import { ARTICULO_VACIO, cargarArticulos, cargarCatalogos, filtrarArticulos, guardarArticulo, mensajeDeError } from './inventario';
import { Campo, MensajeError, Tabla, Titulo } from './componentes';
import Categorias from './Categorias';
import { useDatos } from './useDatos';

const cargar = async () => {
  const [articulos, catalogos] = await Promise.all([cargarArticulos(), cargarCatalogos()]);
  return { articulos, categorias: catalogos.categorias };
};
const CASILLA = 'flex min-h-[44px] w-fit cursor-pointer items-center gap-2 text-titulo dark:text-slate-200';

export default function Articulos() {
  const { datos: { articulos, categorias }, cargando, error, recargar } = useDatos(cargar, { articulos: [], categorias: [] });
  const { modal, mostrar } = useAviso();
  const [id, setId] = useState(null); // null = artículo nuevo
  const [form, setForm] = useState(ARTICULO_VACIO);
  const [texto, setTexto] = useState('');
  const [guardando, setGuardando] = useState(false);
  const formulario = useRef(null);
  const visibles = filtrarArticulos(articulos, useDeferredValue(texto));

  const cambiar = (nombre, valor) => setForm((f) => ({ ...f, [nombre]: valor }));
  const campo = (nombre) => ({ required: true, value: form[nombre], onChange: (e) => cambiar(nombre, e.target.value) });
  const nuevo = () => { setId(null); setForm(ARTICULO_VACIO); };
  const editar = (a) => {
    setId(a.id_articulo);
    setForm({ ...Object.fromEntries(Object.keys(ARTICULO_VACIO).map((k) => [k, a[k]])), existencia_minima: String(a.existencia_minima) });
    formulario.current?.scrollIntoView({ block: 'center' });
  };

  // La categoría nueva queda elegida si aún no había una; si se renombró la elegida, el formulario sigue el cambio
  const categoriaGuardada = async (nombre, anterior) => {
    await recargar();
    setForm((f) => (f.categoria === (anterior ?? '') ? { ...f, categoria: nombre } : f));
  };

  const guardar = async (e) => {
    e.preventDefault();
    setGuardando(true);
    try {
      await guardarArticulo(id, form);
      nuevo();
      mostrar('success', 'Artículo guardado', id ? 'Los cambios quedaron guardados.' : 'Ya puede registrarle entradas.');
      recargar();
    } catch (err) {
      mostrar('error', 'No se guardó el artículo', mensajeDeError(err, 'No fue posible guardar el artículo.'));
    } finally {
      setGuardando(false);
    }
  };

  const columnas = [
    { titulo: 'Código', valor: (a) => a.codigo },
    { titulo: 'Artículo', valor: (a) => a.nombre, ajusta: true },
    { titulo: 'Categoría', valor: (a) => a.categoria },
    { titulo: 'Unidad', valor: (a) => a.unidad },
    { titulo: 'Mínimo', valor: (a) => a.existencia_minima, numero: true },
    { titulo: 'Maneja lote', valor: (a) => (a.maneja_lote ? 'Sí' : 'No') },
    { titulo: 'Estado', valor: (a) => (a.estado ? 'Activo' : 'Inactivo') },
    {
      titulo: 'Acciones',
      valor: (a) => (
        <button
          type="button" onClick={() => editar(a)} aria-label={`Editar ${a.nombre}`}
          className="min-h-[44px] rounded-lg px-3 font-medium text-green-700 hover:bg-primario-suave focus:outline-none focus-visible:ring-2 focus-visible:ring-green-500 dark:text-green-400 dark:hover:bg-slate-800"
        >
          Editar
        </button>
      ),
    },
  ];

  return (
    <>
      <CustomModal {...modal} />
      <Titulo>{id ? 'Editar artículo' : 'Nuevo artículo'}</Titulo>
      <MensajeError>{error}</MensajeError>
      <form ref={formulario} onSubmit={guardar} className="mb-8 rounded-lg border border-borde p-4 dark:border-slate-700">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <Campo etiqueta="Código" maxLength={30} {...campo('codigo')} />
          <Campo etiqueta="Nombre" maxLength={150} className="md:col-span-2" {...campo('nombre')} />
          <Campo etiqueta="Categoría" como="select" {...campo('categoria')}>
            <option value="">Elija una categoría</option>
            {categorias.map((c) => <option key={c.id_categoria} value={c.nombre}>{c.nombre}</option>)}
          </Campo>
          <Campo etiqueta="Unidad" maxLength={30} placeholder="Unidad, par, frasco..." {...campo('unidad')} />
          <Campo etiqueta="Existencia mínima" type="number" min="0" step="1" inputMode="numeric" {...campo('existencia_minima')} />
        </div>
        <div className="mt-4 flex flex-wrap gap-x-8">
          <label className={CASILLA}>
            <input type="checkbox" className="h-[18px] w-[18px]" checked={form.maneja_lote} onChange={(e) => cambiar('maneja_lote', e.target.checked)} />
            Maneja lote y vencimiento
          </label>
          <label className={CASILLA}>
            <input type="checkbox" className="h-[18px] w-[18px]" checked={form.estado} onChange={(e) => cambiar('estado', e.target.checked)} />
            Activo
          </label>
        </div>
        <div className="mt-4 flex flex-wrap justify-end gap-3">
          <button type="button" className={BOTON_LIMPIAR} onClick={nuevo} disabled={guardando}>{id ? 'Cancelar' : 'Limpiar'}</button>
          <button type="submit" className={BOTON_PRINCIPAL} disabled={guardando}>{guardando ? 'Guardando...' : 'Guardar artículo'}</button>
        </div>
      </form>

      <Categorias categorias={categorias} alGuardar={categoriaGuardada} />

      <Campo etiqueta="Buscar artículo" className="mb-4" value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Código, nombre o categoría" />
      <Tabla etiqueta="Artículos" columnas={columnas} filas={visibles} clave={(a) => a.id_articulo} cargando={cargando} vacio="No hay artículos que mostrar." />
    </>
  );
}
