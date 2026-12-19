import React, { useDeferredValue, useState } from 'react';
import { PencilLine, Trash } from 'lucide-react';
import { formatearFecha } from '@/utils/fechas';
import Paginador from '@/components/Paginador';
import { normalizarBusqueda } from './turnos';

import TablaDesplazable from '@/components/TablaDesplazable';
const TH = 'whitespace-nowrap px-6 py-3 text-left text-sm font-semibold text-titulo dark:text-gray-300';

// Turnos del paciente con buscador (ID, clínica y fecha), filas por página y paginación numerada.
// puedeModificar(turno): false desactiva editar y cancelar (clínica no asignada al usuario)
export default function TablaTurnos({ turnos, onEditar, onCancelar, puedeModificar = () => true }) {
  const [busqueda, setBusqueda] = useState('');
  const [pagina, setPagina] = useState(1);
  const [filas, setFilas] = useState(5);

  // El filtrado va con el valor diferido: el campo de búsqueda responde al instante
  const q = normalizarBusqueda(useDeferredValue(busqueda)).trim();
  const filtrados = q
    ? turnos.filter((t) => normalizarBusqueda(
      [t.id_turno_cod || t.id_turno, t.nombre_clinica, formatearFecha(t.fecha_turno), String(t.fecha_turno || '').slice(0, 10)].join(' ')
    ).includes(q))
    : turnos;
  const totalPaginas = Math.ceil(filtrados.length / filas);
  // Si se cancela el último turno de la última página, se retrocede
  const actual = Math.min(pagina, Math.max(1, totalPaginas));
  const visibles = filtrados.slice((actual - 1) * filas, actual * filas);

  return (
    <>
      <div className="flex flex-wrap items-center justify-between mb-2 gap-3">
        <input
          type="text"
          value={busqueda}
          onChange={(e) => { setBusqueda(e.target.value); setPagina(1); }}
          placeholder="Buscar en la tabla..."
          className="w-full sm:w-72 px-3 py-1.5 border border-borde-campo dark:border-slate-700 rounded-lg dark:bg-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-green-500"
        />
        <div className="flex flex-wrap items-center gap-3">
          <label className="text-sm text-titulo dark:text-gray-300">Filas por página:</label>
          <select
            value={filas}
            onChange={(e) => { setFilas(parseInt(e.target.value, 10)); setPagina(1); }}
            className="px-2 py-1 border border-borde-campo dark:border-slate-700 rounded-lg dark:bg-slate-800 dark:text-white"
          >
            {[3, 5, 10, 15].map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800 shadow-tarjeta overflow-hidden sm:rounded-lg">
        <TablaDesplazable>
          <table className="min-w-full divide-y divide-borde dark:divide-gray-700">
            <thead className="bg-fila-alterna dark:bg-slate-700">
              <tr>
                {['ID Turno', 'Clínica', 'Fecha', 'Acciones'].map((t) => <th key={t} scope="col" className={TH}>{t}</th>)}
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-slate-800 divide-y divide-borde dark:divide-gray-700">
              {filtrados.length > 0 ? (
                visibles.map((turno) => {
                  const permitido = puedeModificar(turno);
                  const titulo = (accion) => (permitido ? accion : `${accion}: la clínica ${turno.nombre_clinica} no está asignada a tu usuario`);
                  return (
                  <tr key={turno.id_turno} className="hover:bg-fila-alterna dark:hover:bg-slate-700">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-blue-600 dark:text-blue-400">{turno.id_turno_cod}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-titulo dark:text-gray-200">{turno.nombre_clinica}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-texto dark:text-gray-400">{formatearFecha(turno.fecha_turno)}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <div className="flex gap-2">
                        <button
                          title={titulo('Editar')}
                          aria-label={titulo('Editar')}
                          disabled={!permitido}
                          className="px-3 py-1.5 text-xs font-medium text-blue-600 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 hover:text-blue-700 dark:bg-blue-900/20 dark:text-blue-400 dark:border-blue-800 dark:hover:bg-blue-900/30 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                          onClick={() => onEditar(turno.id_turno)}
                        >
                          <PencilLine />
                        </button>
                        <button
                          title={titulo('Cancelar turno')}
                          aria-label={titulo('Cancelar turno')}
                          disabled={!permitido}
                          className="px-3 py-1.5 text-xs font-medium text-red-600 bg-peligro-suave border border-peligro/30 rounded-lg hover:bg-red-100 hover:text-peligro-oscuro dark:bg-red-900/20 dark:text-red-400 dark:border-red-800 dark:hover:bg-red-900/30 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                          onClick={() => onCancelar(turno.id_turno)}
                        >
                          <Trash />
                        </button>
                      </div>
                    </td>
                  </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="4" className="px-6 py-4 text-center text-sm text-texto dark:text-gray-400">
                    {turnos.length === 0 ? 'No hay turnos registrados para este paciente' : 'No se encontraron turnos con esa búsqueda'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </TablaDesplazable>
      </div>

      <Paginador pagina={actual} total={totalPaginas} onCambiar={setPagina} />
    </>
  );
}
