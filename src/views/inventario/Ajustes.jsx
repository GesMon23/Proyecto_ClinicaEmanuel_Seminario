import React, { useState } from 'react';
import CustomModal from '@/components/CustomModal';
import { BOTON_PRINCIPAL } from '@/constants/botones';
import { useAviso } from '@/hooks/useAviso';
import { articulosDeLotes, cargarLotesConAgotados, mensajeDeError, registrarAjuste, textoDeLote } from './inventario';
import { Campo, MensajeError, RegistradoPor, Titulo } from './componentes';
import { useDatos } from './useDatos';

const VACIO = { idArticulo: '', idLote: '', contada: '', observaciones: '' };

// Corrige la existencia de un lote con lo que se contó en la bodega.
export default function Ajustes() {
  const { datos: lotes, error, recargar } = useDatos(cargarLotesConAgotados, []);
  const { modal, mostrar } = useAviso();
  const [form, setForm] = useState(VACIO);
  const [guardando, setGuardando] = useState(false);

  const suyos = lotes.filter((l) => l.id_articulo === form.idArticulo);
  const lote = lotes.find((l) => l.id_lote === form.idLote);
  const diferencia = lote && /^\d+$/.test(form.contada) ? Number(form.contada) - lote.existencia : null;
  const cambiar = (nombre) => (e) => setForm((f) => ({ ...f, [nombre]: e.target.value }));
  const elegirArticulo = (e) => {
    const deEste = lotes.filter((l) => l.id_articulo === e.target.value);
    setForm({ ...VACIO, idArticulo: e.target.value, idLote: deEste.length === 1 ? deEste[0].id_lote : '' });
  };

  const guardar = async (e) => {
    e.preventDefault();
    setGuardando(true);
    try {
      await registrarAjuste(lote, form.contada, form.observaciones);
      setForm(VACIO);
      mostrar('success', 'Ajuste registrado', 'La existencia quedó igual al conteo.');
    } catch (err) {
      mostrar('error', 'No se registró el ajuste', mensajeDeError(err, 'No fue posible registrar el ajuste.'));
    } finally {
      setGuardando(false);
      recargar();
    }
  };

  return (
    <>
      <CustomModal {...modal} />
      <Titulo detalle="Cuente lo que hay en la bodega y escriba la cantidad total, no la diferencia.">Ajustar existencia</Titulo>
      <MensajeError>{error}</MensajeError>
      <form onSubmit={guardar}>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <Campo etiqueta="Artículo" como="select" required value={form.idArticulo} onChange={elegirArticulo}>
            <option value="">Elija un artículo</option>
            {articulosDeLotes(lotes).map((a) => <option key={a.id_articulo} value={a.id_articulo}>{a.codigo} - {a.nombre}</option>)}
          </Campo>
          <Campo etiqueta="Lote" como="select" required value={form.idLote} disabled={!form.idArticulo} onChange={cambiar('idLote')}>
            <option value="">Elija un lote</option>
            {suyos.map((l) => <option key={l.id_lote} value={l.id_lote}>{textoDeLote(l)}</option>)}
          </Campo>
          <Campo etiqueta="Cantidad contada" type="number" min="0" step="1" inputMode="numeric" required value={form.contada} onChange={cambiar('contada')} />
        </div>
        <Campo etiqueta="Explicación" como="textarea" rows={2} maxLength={500} required className="mt-4" value={form.observaciones} onChange={cambiar('observaciones')} placeholder="Por qué no coincide" />
        {diferencia !== null && (
          <p role="status" className="mt-4 text-titulo dark:text-slate-200">
            {diferencia === 0
              ? 'El conteo coincide con la existencia: no hay nada que ajustar.'
              : `Se ${diferencia > 0 ? 'sumarán' : 'restarán'} ${Math.abs(diferencia)} (de ${lote.existencia} a ${form.contada}).`}
          </p>
        )}
        <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
          <RegistradoPor />
          <button type="submit" className={BOTON_PRINCIPAL} disabled={guardando || !diferencia}>{guardando ? 'Registrando...' : 'Registrar ajuste'}</button>
        </div>
      </form>
    </>
  );
}
