import React, { useState } from 'react';
import CustomModal from '@/components/CustomModal';
import { BOTON_LIMPIAR, BOTON_PRINCIPAL } from '@/constants/botones';
import { useAviso } from '@/hooks/useAviso';
import { cargarArticulos, cargarCatalogos, errorDeEntrada, fecha, legible, mensajeDeError, registrarEntrada } from './inventario';
import { BotonQuitar, Campo, MensajeError, RegistradoPor, Tabla, Titulo } from './componentes';
import { useDatos } from './useDatos';

const cargar = async () => {
  const [articulos, catalogos] = await Promise.all([cargarArticulos(), cargarCatalogos()]);
  return { articulos: articulos.filter((a) => a.estado), motivos: catalogos.motivosEntrada };
};
const DATOS = { motivo: 'COMPRA', proveedor: '', documento: '', observaciones: '' };
const LINEA = { idArticulo: '', lote: '', vence: '', cantidad: '', costo: '' };

// Entrada manual a la bodega: se arma la lista de artículos y se registra completa.
export default function Entradas() {
  const { datos: { articulos, motivos }, error } = useDatos(cargar, { articulos: [], motivos: [] });
  const { modal, mostrar } = useAviso();
  const [datos, setDatos] = useState(DATOS);
  const [linea, setLinea] = useState(LINEA);
  const [lineas, setLineas] = useState([]);
  const [errorLinea, setErrorLinea] = useState('');
  const [guardando, setGuardando] = useState(false);

  const articulo = articulos.find((a) => a.id_articulo === linea.idArticulo);
  const campo = (nombre) => ({ value: datos[nombre], onChange: (e) => setDatos((d) => ({ ...d, [nombre]: e.target.value })) });
  const campoLinea = (nombre) => ({ value: linea[nombre], onChange: (e) => setLinea((l) => ({ ...l, [nombre]: e.target.value })) });

  const agregar = (e) => {
    e.preventDefault();
    const problema = errorDeEntrada(articulo, linea);
    setErrorLinea(problema);
    if (problema) return;
    setLineas((l) => [...l, { ...linea, articulo, id: crypto.randomUUID?.() || `${Date.now()}` }]);
    setLinea(LINEA);
  };

  const limpiar = () => { setDatos(DATOS); setLinea(LINEA); setLineas([]); setErrorLinea(''); };

  const registrar = async () => {
    setGuardando(true);
    try {
      await registrarEntrada(datos, lineas);
      limpiar();
      mostrar('success', 'Entrada registrada', 'La existencia ya está actualizada.');
    } catch (e) {
      mostrar('error', 'No se registró la entrada', mensajeDeError(e, 'No fue posible registrar la entrada. Revise Movimientos antes de repetirla.'));
    } finally {
      setGuardando(false);
    }
  };

  const columnas = [
    { titulo: 'Artículo', valor: (l) => l.articulo.nombre, ajusta: true },
    { titulo: 'Lote', valor: (l) => l.lote || '-' },
    { titulo: 'Vence', valor: (l) => fecha(l.vence) || '-' },
    { titulo: 'Cantidad', valor: (l) => `${l.cantidad} ${l.articulo.unidad}`, numero: true },
    { titulo: 'Costo unitario', valor: (l) => l.costo || '-', numero: true },
    { titulo: 'Quitar', valor: (l) => <BotonQuitar etiqueta={`Quitar ${l.articulo.nombre}`} onClick={() => setLineas((x) => x.filter((y) => y.id !== l.id))} /> },
  ];

  return (
    <>
      <CustomModal {...modal} />
      <Titulo detalle="Escriba las cantidades en la unidad del artículo: una caja de 100 guantes son 100 unidades.">Registrar entrada</Titulo>
      <MensajeError>{error}</MensajeError>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Campo etiqueta="Motivo" como="select" {...campo('motivo')}>
          {motivos.map((m) => <option key={m} value={m}>{legible(m)}</option>)}
        </Campo>
        <Campo etiqueta="Proveedor" maxLength={200} {...campo('proveedor')} />
        <Campo etiqueta="Factura o documento" maxLength={60} {...campo('documento')} />
      </div>

      <form onSubmit={agregar} className="mt-6 rounded-lg border border-borde p-4 dark:border-slate-700">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <Campo etiqueta="Artículo" como="select" className="md:col-span-2" value={linea.idArticulo} onChange={(e) => setLinea({ ...LINEA, idArticulo: e.target.value })}>
            <option value="">Elija un artículo</option>
            {articulos.map((a) => <option key={a.id_articulo} value={a.id_articulo}>{a.codigo} - {a.nombre}</option>)}
          </Campo>
          <Campo etiqueta={articulo ? `Cantidad (${articulo.unidad})` : 'Cantidad'} type="number" min="1" step="1" inputMode="numeric" {...campoLinea('cantidad')} />
          {articulo?.maneja_lote && <Campo etiqueta="Número de lote" maxLength={60} {...campoLinea('lote')} />}
          {articulo?.maneja_lote && <Campo etiqueta="Vencimiento" type="date" {...campoLinea('vence')} />}
          <Campo etiqueta="Costo unitario (opcional)" type="number" min="0" step="0.01" inputMode="decimal" {...campoLinea('costo')} />
        </div>
        <MensajeError>{errorLinea}</MensajeError>
        <button type="submit" className={`${BOTON_PRINCIPAL} mt-4`}>Agregar a la lista</button>
      </form>

      <div className="mt-6">
        <Tabla etiqueta="Artículos de la entrada" columnas={columnas} filas={lineas} clave={(l) => l.id} vacio="Todavía no ha agregado artículos." />
      </div>
      <Campo etiqueta="Observaciones" como="textarea" rows={2} maxLength={500} className="mt-4" {...campo('observaciones')} />

      <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
        <RegistradoPor />
        <button type="button" className={BOTON_LIMPIAR} onClick={limpiar} disabled={guardando}>Limpiar</button>
        <button type="button" className={BOTON_PRINCIPAL} onClick={registrar} disabled={guardando || lineas.length === 0}>
          {guardando ? 'Registrando...' : 'Registrar entrada'}
        </button>
      </div>
    </>
  );
}
