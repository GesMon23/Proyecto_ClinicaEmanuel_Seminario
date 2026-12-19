import React from 'react';
import { RefreshCw } from 'lucide-react';
import { cn } from '@/utils/cn';

// Animación de carga común de todo el sistema (la misma de Llamado de turnos): ícono girando + texto.
// Respeta "reducir movimiento" del sistema operativo y se anuncia a los lectores de pantalla.
//   variante: 'pantalla' (ocupa la vista), 'bloque' (dentro de una sección), 'linea' (junto a otro contenido) o
//   'lista' (esqueleto de un listado mientras llegan sus filas)
const VARIANTES = {
  pantalla: { caja: 'flex min-h-[60vh] flex-col items-center justify-center gap-4', icono: 'h-12 w-12', texto: 'text-lg' },
  bloque: { caja: 'flex flex-col items-center justify-center gap-3 py-10', icono: 'h-9 w-9', texto: 'text-base' },
  linea: { caja: 'inline-flex items-center gap-2', icono: 'h-4 w-4', texto: 'text-sm' },
};

// Esqueleto de un listado (encabezado y filas grises que laten): la pantalla no salta cuando llegan los datos
const Bloque = ({ className }) => (
  <div className={cn('rounded-lg bg-slate-200 motion-safe:animate-pulse dark:bg-slate-700', className)} />
);

function EsqueletoLista({ filas = 5 }) {
  return (
    <div className="space-y-3">
      <Bloque className="h-7 w-48" />
      <div className="divide-y divide-borde rounded-xl border border-borde dark:divide-slate-700/60 dark:border-slate-700">
        {Array.from({ length: filas }, (_, i) => (
          <div key={i} className="flex items-center gap-3 p-4">
            <div className="flex-1 space-y-2">
              <Bloque className={cn('h-4', i % 2 ? 'w-1/2' : 'w-2/3')} />
              <Bloque className="h-3 w-1/3" />
            </div>
            <Bloque className="h-4 w-16" />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Cargando({ texto = 'Cargando datos...', variante = 'bloque', className }) {
  // 'lista': esqueleto de filas; el texto queda solo para los lectores de pantalla
  if (variante === 'lista') {
    return (
      <div role="status" aria-live="polite" aria-busy="true" className={className}>
        <span className="sr-only">{texto}</span>
        <div aria-hidden="true"><EsqueletoLista /></div>
      </div>
    );
  }
  const v = VARIANTES[variante] || VARIANTES.bloque;
  return (
    <div role="status" aria-live="polite" className={cn(v.caja, className)}>
      <RefreshCw className={cn(v.icono, 'text-green-600 motion-safe:animate-spin dark:text-green-400')} aria-hidden="true" />
      <span className={cn(v.texto, 'font-medium text-texto dark:text-slate-300')}>{texto}</span>
    </div>
  );
}

// Fila de tabla mientras se cargan los datos
export function CargandoFila({ colSpan, texto = 'Cargando datos...' }) {
  return (
    <tr>
      <td colSpan={colSpan} className="px-6 py-6">
        <Cargando variante="linea" texto={texto} className="w-full justify-center" />
      </td>
    </tr>
  );
}

// Ícono pequeño para botones ("Buscando...", "Guardando...")
export function IconoCargando({ className }) {
  return <RefreshCw className={cn('h-4 w-4 motion-safe:animate-spin', className)} aria-hidden="true" />;
}
