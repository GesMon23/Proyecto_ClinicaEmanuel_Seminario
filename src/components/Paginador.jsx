import React from 'react';
import { ChevronsLeft, ChevronsRight } from 'lucide-react';
import { PAG_ACTUAL, PAG_CAPSULA, PAG_FLECHA, PAG_OTRA } from '@/constants/paginacion';

// Paginación numerada: Anterior, 1..N y Siguiente. `pagina` empieza en 1.
export default function Paginador({ pagina, total, onCambiar, className = 'mt-4' }) {
  if (total <= 1) return null;
  return (
    <div className={`${PAG_CAPSULA} ${className}`}>
      <button className={PAG_FLECHA} disabled={pagina === 1} onClick={() => onCambiar(pagina - 1)} title="Anterior">
        <ChevronsLeft size={20} aria-hidden="true" /><span className="sr-only">Anterior</span>
      </button>
      {Array.from({ length: total }, (_, i) => (
        <button
          key={i}
          className={pagina === i + 1 ? PAG_ACTUAL : PAG_OTRA}
          aria-current={pagina === i + 1 ? 'page' : undefined}
          onClick={() => onCambiar(i + 1)}
        >
          {i + 1}
        </button>
      ))}
      <button className={PAG_FLECHA} disabled={pagina === total} onClick={() => onCambiar(pagina + 1)} title="Siguiente">
        <ChevronsRight size={20} aria-hidden="true" /><span className="sr-only">Siguiente</span>
      </button>
    </div>
  );
}
