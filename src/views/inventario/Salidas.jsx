import React, { useState } from 'react';
import CustomModal from '@/components/CustomModal';
import { BOTON_LIMPIAR, BOTON_PRINCIPAL } from '@/constants/botones';
import { useAviso } from '@/hooks/useAviso';
import {
  articulosDeLotes, cargarCatalogos, cargarLotes, errorDeSalida, legible, mensajeDeError, registrarSalida, textoDeLote,
} from './inventario';
import { BotonQuitar, Campo, MensajeError, RegistradoPor, Tabla, Titulo } from './componentes';
import { useDatos } from './useDatos';

const cargar = async () => {
  const [lotes, catalogos] = await Promise.all([cargarLotes(), cargarCatalogos()]);
  return { lotes, motivos: catalogos.motivosSalida, clinicas: catalogos.clinicas };
};
const DATOS = { motivo: 'ENTREGA', id_clinica: '', documento: '', observaciones: '' };
const LINEA = { idArticulo: '', idLote: '', cantidad: '' };

// Salida manual de la bodega: el usuario elige el artículo, el lote y la cantidad. Nada se descuenta solo.
export default function Salidas() {
  const { datos: { lotes, motivos, clinicas }, error, recargar } = useDatos(cargar, { lotes: [], motivos: [], clinicas: [] });
  const { modal, mostrar } = useAviso();
  const [datos, setDatos] = useState(DATOS);
  const [linea, setLinea] = useState(LINEA);
  const [lineas, setLineas] = useState([]);
  const [errorLinea, setErrorLinea] = useState('');
  const [guardando, setGuardando] = useState(false);

  const lotesDelArticulo = lotes.filter((l) => l.id_articulo === linea.idArticulo);
  const campo = (nombre) => ({ value: datos[nombre], onChange: (e) => setDatos((d) => ({ ...d, [nombre]: e.target.value })) });

  // Con un solo lote no hay nada que elegir
  const elegirArticulo = (idArticulo) => {
    const suyos = lotes.filter((l) => l.id_articulo === idArticulo);
    setLinea({ ...LINEA, idArticulo, idLote: suyos.length === 1 ? suyos[0].id_lote : '' });
  };

  const agregar = (e) => {
    e.preventDefault();
    const lote = lotes.find((l) => l.id_lote === linea.idLote);
    const problema = errorDeSalida(lote, linea.cantidad, lineas, datos.motivo);
    setErrorLinea(problema);
    if (problema) return;
    setLineas((l) => [...l, { lote, cantidad: linea.cantidad }]);
    setLinea(LINEA);
  };

  const limpiar = () => { setDatos(DATOS); setLinea(LINEA); setLineas([]); setErrorLinea(''); };

  const registrar = async () => {
    setGuardando(true);
    try {
      await registrarSalida(datos, lineas);
      limpiar();
      mostrar('success', 'Salida registrada', 'La existencia ya está actualizada.');
    } catch (e) {
      mostrar('error', 'No se registró la salida', mensajeDeError(e, 'No fue posible registrar la salida. Revise Movimientos antes de repetirla.'));
    } finally {
      setGuardando(false);
      recargar();
    }
  };

  const columnas = [
    { titulo: 'Artículo', valor: (l) => l.lote.nombre, ajusta: true },
    { titulo: 'Lote', valor: (l) => l.lote.numero || '-' },
    { titulo: 'Cantidad', valor: (l) => `${l.cantidad} ${l.lote.unidad}`, numero: true },
    {
      titulo: 'Quitar',
      valor: (l) => <BotonQuitar etiqueta={`Quitar ${l.lote.nombre}`} onClick={() => setLineas((x) => x.filter((y) => y !== l))} />,
    },
  ];

  return (
    <>
      <CustomModal {...modal} />
      <Titulo detalle="Los lotes aparecen en orden de vencimiento: entregue primero el que vence antes.">Registrar salida</Titulo>
      <MensajeError>{error}</MensajeError>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Campo etiqueta="Motivo" como="select" {...campo('motivo')}>
          {motivos.map((m) => <option key={m} value={m}>{legible(m)}</option>)}
        </Campo>
        <Campo etiqueta="Destino (opcional)" como="select" {...campo('id_clinica')}>
          <option value="">Sin indicar</option>
          {clinicas.map((c) => <option key={c.id_clinica} value={c.id_clinica}>{c.descripcion}</option>)}
        </Campo>
        <Campo etiqueta="Documento (opcional)" maxLength={60} {...campo('documento')} />
      </div>

      <form onSubmit={agregar} className="mt-6 rounded-lg border border-borde p-4 dark:border-slate-700">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <Campo etiqueta="Artículo" como="select" value={linea.idArticulo} onChange={(e) => elegirArticulo(e.target.value)}>
            <option value="">Elija un artículo</option>
            {articulosDeLotes(lotes).map((a) => <option key={a.id_articulo} value={a.id_articulo}>{a.codigo} - {a.nombre}</option>)}
          </Campo>
          <Campo etiqueta="Lote" como="select" value={linea.idLote} disabled={!linea.idArticulo} onChange={(e) => setLinea((l) => ({ ...l, idLote: e.target.value }))}>
            <option value="">Elija un lote</option>
            {lotesDelArticulo.map((l) => <option key={l.id_lote} value={l.id_lote}>{textoDeLote(l)}</option>)}
          </Campo>
          <Campo
            etiqueta={lotesDelArticulo.length ? `Cantidad (${lotesDelArticulo[0].unidad})` : 'Cantidad'} type="number" min="1" step="1" inputMode="numeric"
            value={linea.cantidad} onChange={(e) => setLinea((l) => ({ ...l, cantidad: e.target.value }))}
          />
        </div>
        <MensajeError>{errorLinea}</MensajeError>
        <button type="submit" className={`${BOTON_PRINCIPAL} mt-4`}>Agregar a la lista</button>
      </form>

      <div className="mt-6">
        <Tabla etiqueta="Artículos de la salida" columnas={columnas} filas={lineas} clave={(l) => l.lote.id_lote} vacio="Todavía no ha agregado artículos." />
      </div>
      <Campo etiqueta="Observaciones" como="textarea" rows={2} maxLength={500} className="mt-4" {...campo('observaciones')} />

      <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
        <RegistradoPor />
        <button type="button" className={BOTON_LIMPIAR} onClick={limpiar} disabled={guardando}>Limpiar</button>
        <button type="button" className={BOTON_PRINCIPAL} onClick={registrar} disabled={guardando || lineas.length === 0}>
          {guardando ? 'Registrando...' : 'Registrar salida'}
        </button>
      </div>
    </>
  );
}
