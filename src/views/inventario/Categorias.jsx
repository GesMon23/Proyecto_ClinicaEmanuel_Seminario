import React, { useState } from 'react';
import { Pencil } from 'lucide-react';
import { BOTON_LIMPIAR, BOTON_PRINCIPAL } from '@/constants/botones';
import { guardarCategoria, mensajeDeError } from './inventario';
import { Campo, MensajeError } from './componentes';

// Crear categorías y cambiarles el nombre. alGuardar(nombre, anterior): anterior es null si la categoría es nueva.
export default function Categorias({ categorias, alGuardar }) {
  const [editada, setEditada] = useState(null); // null = categoría nueva
  const [nombre, setNombre] = useState('');
  const [error, setError] = useState('');
  const [aviso, setAviso] = useState('');
  const [guardando, setGuardando] = useState(false);

  const elegir = (categoria) => { setEditada(categoria); setNombre(categoria?.nombre || ''); setError(''); setAviso(''); };

  const guardar = async (e) => {
    e.preventDefault();
    setGuardando(true);
    setError('');
    setAviso('');
    try {
      const guardada = await guardarCategoria(editada?.id_categoria, nombre);
      alGuardar(guardada, editada?.nombre ?? null);
      elegir(null);
      setAviso(`Categoría ${guardada} guardada.`);
    } catch (err) {
      setError(mensajeDeError(err, 'No fue posible guardar la categoría.'));
    } finally {
      setGuardando(false);
    }
  };

  return (
    <section aria-labelledby="titulo-categorias" className="mb-8 rounded-lg border border-borde p-4 dark:border-slate-700">
      <h3 id="titulo-categorias" className="mb-4 text-lg font-semibold text-titulo dark:text-white">Categorías</h3>
      <form onSubmit={guardar} className="flex flex-wrap items-end gap-3">
        <Campo
          etiqueta={editada ? `Nuevo nombre de ${editada.nombre}` : 'Nueva categoría'} className="w-full md:w-96"
          required maxLength={60} value={nombre} onChange={(e) => setNombre(e.target.value)}
        />
        <button type="submit" className={BOTON_PRINCIPAL} disabled={guardando || !nombre.trim()}>{editada ? 'Guardar nombre' : 'Crear categoría'}</button>
        {editada && <button type="button" className={BOTON_LIMPIAR} onClick={() => elegir(null)} disabled={guardando}>Cancelar cambio</button>}
      </form>
      <MensajeError>{error}</MensajeError>
      <p role="status" className="mt-2 min-h-[1.25rem] text-sm text-exito-oscuro dark:text-green-400">{aviso}</p>
      <ul className="m-0 mt-2 flex list-none flex-wrap gap-2 p-0">
        {categorias.map((c) => (
          <li key={c.id_categoria}>
            <button
              type="button" onClick={() => elegir(c)} aria-label={`Cambiar nombre de ${c.nombre}`} title="Cambiar nombre"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-borde-campo px-3 text-sm text-titulo transition-colors hover:bg-fila-alterna focus:outline-none focus-visible:ring-2 focus-visible:ring-green-500 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              {c.nombre}
              <span className="text-xs text-texto dark:text-slate-400">{c.articulos} {c.articulos === 1 ? 'artículo' : 'artículos'}</span>
              <Pencil size={14} aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
