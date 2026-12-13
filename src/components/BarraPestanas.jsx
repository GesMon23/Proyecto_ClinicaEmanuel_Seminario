import React from 'react';
import { PESTANA_ACTIVA, PESTANA_FILA, PESTANA_INACTIVA, PESTANA_TARJETA } from '@/constants/pestanas';

// Botones de las pestañas de un módulo (solo las que el usuario puede ver, ver usePestanas).
//   acciones: botones extra que no son pestañas, p. ej. abrir la pantalla de TV: [{ clave, etiqueta, alHacerClic }]
export default function BarraPestanas({ pestanas, activa, onCambio, acciones = [] }) {
  return (
    <div className={`${PESTANA_FILA} ${PESTANA_TARJETA} mb-6`}>
      {pestanas.map((p) => (
        <button
          key={p.clave}
          type="button"
          aria-pressed={activa === p.clave}
          className={activa === p.clave ? PESTANA_ACTIVA : PESTANA_INACTIVA}
          onClick={() => onCambio(p.clave)}
        >
          {p.etiqueta}
        </button>
      ))}
      {acciones.map((a) => (
        <button key={a.clave} type="button" className={`${PESTANA_INACTIVA} md:ml-auto`} onClick={a.alHacerClic}>
          {a.etiqueta}
        </button>
      ))}
    </div>
  );
}
