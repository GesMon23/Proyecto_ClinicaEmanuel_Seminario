import React from 'react';
import logoClinica from '@/assets/logoClinica2.webp';
import { usePestanas } from '@/hooks/usePestanas';

import { PESTANA_ACTIVA, PESTANA_FILA, PESTANA_INACTIVA } from '@/constants/pestanas';

// Marco de las pantallas de registro clínico (Nutrición, Psicología): encabezado, pestañas Registro / Consulta
// (solo las que permite el usuario). modulo: 'nutricion' | 'psicologia' (ver constants/permisos.js)
export default function PantallaRegistro({ modulo, titulo, registro, consulta }) {
  const { visibles, activa, setActiva } = usePestanas(modulo);
  const contenido = { registro, consulta };
  return (
    <div className="w-full px-0 sm:px-4 md:px-8 py-6">
      <div className="w-full mb-10">
        <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-tarjeta border border-borde dark:border-slate-700 overflow-hidden w-full mt-4">
          <div className="p-3 sm:p-6 min-w-0">
            <div className="w-full text-center mb-6">
              <div className="flex items-center justify-center gap-6 flex-wrap">
                <img
                  src={logoClinica}
                  alt="Logo Clínica"
                  className="h-[160px] max-w-[260px] object-contain bg-white rounded-2xl shadow-flotante p-2 dark:bg-slate-800"
                />
                <span className="text-3xl font-semibold text-titulo dark:text-white mb-4">{titulo}</span>
              </div>
              <hr className="mt-4 border-borde dark:border-gray-600" />
            </div>

            <div className={`${PESTANA_FILA} mb-6 md:border-b md:border-borde md:dark:border-slate-700`}>
              {visibles.map((p) => (
                <button
                  key={p.clave}
                  type="button"
                  aria-pressed={activa === p.clave}
                  onClick={() => setActiva(p.clave)}
                  className={activa === p.clave ? PESTANA_ACTIVA : PESTANA_INACTIVA}
                >
                  {p.etiqueta}
                </button>
              ))}
            </div>

            {contenido[activa] ?? null}
          </div>
        </div>
      </div>
    </div>
  );
}
