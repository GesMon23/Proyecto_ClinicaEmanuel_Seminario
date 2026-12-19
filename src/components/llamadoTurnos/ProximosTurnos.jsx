import React from 'react';
import { formatearFecha } from '@/utils/fechas';

import TablaDesplazable from '@/components/TablaDesplazable';
const TH = 'whitespace-nowrap px-6 py-3 text-left text-sm font-semibold text-titulo dark:text-gray-300';
const TD = 'px-6 py-4 whitespace-nowrap text-sm text-texto dark:text-gray-400';

export default function ProximosTurnos({ clinica, turnos }) {
  return (
    <div className="mb-6">
      <h4 className="text-xl font-semibold mb-4 text-titulo dark:text-white">Próximos Turnos - {clinica}</h4>
      <div className="bg-white dark:bg-slate-800 shadow-tarjeta overflow-hidden sm:rounded-lg">
        <TablaDesplazable>
          <table className="min-w-full divide-y divide-borde dark:divide-gray-700">
            <thead className="bg-fila-alterna dark:bg-slate-700">
              <tr>
                {['Código', 'Paciente', 'No. Afiliación', 'Fecha'].map((t) => <th key={t} scope="col" className={TH}>{t}</th>)}
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-slate-800 divide-y divide-borde dark:divide-gray-700">
              {turnos.length > 0 ? (
                turnos.map((turno, index) => (
                  <tr key={turno.id_turno_cod || index} className="hover:bg-fila-alterna dark:hover:bg-slate-700">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-blue-600 dark:text-blue-400">{turno.id_turno_cod}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-titulo dark:text-gray-200">{turno.nombrepaciente}</td>
                    <td className={TD}>{turno.no_afiliacion}</td>
                    <td className={TD}>{formatearFecha(turno.fecha_turno)}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" className="px-6 py-4 text-center text-sm text-texto dark:text-gray-400">No hay turnos programados</td>
                </tr>
              )}
            </tbody>
          </table>
        </TablaDesplazable>
      </div>
    </div>
  );
}
