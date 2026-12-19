import React from 'react';
import { PESTANA_ACTIVA, PESTANA_FILA, PESTANA_INACTIVA, PESTANA_TARJETA } from '@/constants/pestanas';

const PESTANAS = ['Datos Personales', 'Historial', 'Referencias', 'Nutrición', 'Psicologia', 'Formularios', 'Turnos', 'Faltistas', 'Laboratorios'];

// Trazos SVG (viewBox 24x24) de cada pestaña
const ICONOS = {
  'Datos Personales': ['M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2', { c: [12, 7, 4] }],
  Historial: ['M3 12a9 9 0 1 0 9-9', 'M3 3v6h6', 'M12 7v5l3 3'],
  Referencias: ['M10 13a5 5 0 0 0 7.07 0l3.54-3.54a5 5 0 0 0-7.07-7.07L11 4', 'M14 11a5 5 0 0 0-7.07 0L3.39 14.54a5 5 0 0 0 7.07 7.07L13 20'],
  Nutrición: ['M12 2v20', 'M7 7h10', 'M5 12h14', 'M7 17h10'],
  Psicologia: ['M20 12a8 8 0 1 0-15.5 2H3v4h4v-2h3a8 8 0 0 0 10-4z'],
  Formularios: ['M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z', 'M14 2v6h6', 'M16 13H8', 'M16 17H8', 'M10 9H8'],
  Turnos: [{ c: [12, 12, 10] }, 'M12 6v6l4 2'],
  Faltistas: ['M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2', { c: [9, 7, 4] }, 'M22 11h-6'],
  Laboratorios: ['M6 2v6l-3 7a4 4 0 0 0 4 5h10a4 4 0 0 0 4-5l-3-7V2', 'M6 6h12'],
};

function Icono({ pestana, activa }) {
  const cls = `h-[18px] w-[18px] flex-shrink-0 ${activa ? 'text-current' : 'text-texto dark:text-gray-300'}`;
  return (
    <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {(ICONOS[pestana] || []).map((t, i) => (typeof t === 'string'
        ? <path key={i} d={t} />
        : <circle key={i} cx={t.c[0]} cy={t.c[1]} r={t.c[2]} />))}
    </svg>
  );
}

export default function NavegacionPestanas({ activa, onCambiar }) {
  return (
    <nav className="w-full mb-4" role="tablist" aria-label="Secciones de paciente">
      <div className={PESTANA_TARJETA}>
        <div className={`${PESTANA_FILA} md:flex-wrap md:justify-center`}>
          {PESTANAS.map((tab) => {
            const seleccionada = activa === tab;
            return (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={seleccionada}
                aria-controls={`panel-${tab.replace(/\s+/g, '-')}`}
                onClick={() => onCambiar(tab)}
                className={seleccionada ? PESTANA_ACTIVA : PESTANA_INACTIVA}
              >
                <span className="inline-flex min-w-0 items-center gap-2">
                  <Icono pestana={tab} activa={seleccionada} />
                  <span className="min-w-0 [overflow-wrap:anywhere]">{tab}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
