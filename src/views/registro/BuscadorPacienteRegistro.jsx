import React, { useId } from 'react';
import { BOTON_LIMPIAR, BOTON_PRINCIPAL } from '@/constants/botones';
import { cn } from '@/utils/cn';

// Banner del paciente encontrado + búsqueda por No. de afiliación (Buscar / Limpiar).
// Sin Row/Col de Bootstrap: sus márgenes negativos lo sacaban 12 px de la tarjeta en el celular.
export default function BuscadorPacienteRegistro({ paciente, noAfiliacion, onCambio, onBuscar, onLimpiar }) {
  const idCampo = useId();
  return (
    <>
      {paciente && (
        <div className="bg-green-100 text-green-900 dark:bg-green-900 dark:text-green-200 border border-green-700 dark:border-green-400 rounded-2xl px-4 py-4 mb-6 text-center [overflow-wrap:anywhere]">
          <div className="text-lg font-semibold"><strong>Paciente:</strong> {paciente.nombre}</div>
          <div className="text-md mt-2"><strong>Edad:</strong> {paciente.edad} años | <strong>Sexo:</strong> {paciente.sexo}</div>
        </div>
      )}

      <div className="mb-4">
        <label htmlFor={idCampo} className="block font-medium text-lg text-titulo dark:text-gray-300">Búsqueda de Paciente</label>
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mt-2">
          <input
            id={idCampo}
            type="text"
            value={noAfiliacion}
            onChange={(e) => onCambio(e.target.value)}
            placeholder="Ingrese número de afiliación"
            className="min-h-[44px] w-full min-w-0 flex-[2] px-3 py-2 border border-borde-campo dark:border-gray-600 rounded-lg shadow-sm bg-white text-titulo focus:outline-none focus:ring-2 focus:ring-green-500 dark:bg-gray-700 dark:text-gray-100"
          />
          <button type="button" className={cn(BOTON_PRINCIPAL, 'w-full sm:w-auto')} onClick={onBuscar}>
            Buscar
          </button>
          <button type="button" className={cn(BOTON_LIMPIAR, 'w-full sm:w-auto')} onClick={onLimpiar}>
            Limpiar
          </button>
        </div>
      </div>
    </>
  );
}
