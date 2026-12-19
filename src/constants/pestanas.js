// Estilo de las pestañas (DESIGN.md):
// Ojo: Bootstrap define .text-white con !important; por eso el blanco de la píldora va con max-md: y no le gana
// al verde de la versión subrayada.
// - Celular: cuadrícula de 2 columnas con píldoras, para que todas queden a la vista sin desplazarse.
//   La activa en sólido primario; las demás con borde.
// - Desde md: fila subrayada; la activa con texto en primario y una línea de 3 px debajo. Si no caben, la fila
//   se desplaza a lo ancho.

export const PESTANA_FILA =
  'grid w-full grid-cols-2 gap-2 md:flex md:items-end md:gap-1 md:overflow-x-auto md:[scrollbar-width:thin]';

const PESTANA =
  'inline-flex min-h-[44px] items-center justify-center gap-2 min-w-0 rounded-lg border px-2 py-2 text-center text-sm font-medium '
  + 'leading-tight transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-green-500 '
  + 'md:min-h-[48px] md:flex-shrink-0 md:rounded-none md:rounded-t-lg md:border-0 md:border-b-[3px] md:px-4 '
  + 'md:text-base md:whitespace-nowrap';

export const PESTANA_ACTIVA =
  `${PESTANA} border-green-700 bg-green-700 max-md:text-white shadow-activo `
  + 'md:border-green-600 md:bg-transparent md:text-green-700 md:shadow-none '
  + 'dark:border-green-600 dark:bg-green-700 dark:shadow-none md:dark:border-green-500 md:dark:bg-transparent md:dark:text-green-400';

export const PESTANA_INACTIVA =
  `${PESTANA} border-borde-campo bg-white text-titulo hover:border-green-300 hover:text-green-700 `
  + 'md:border-transparent md:bg-transparent md:hover:border-green-200 '
  + 'dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:text-green-400 '
  + 'md:dark:border-transparent md:dark:bg-transparent md:dark:hover:border-green-800';

// Contenedor (tarjeta) de la fila de pestañas: con relleno parejo en el celular y pegado abajo desde md
export const PESTANA_TARJETA =
  'w-full rounded-2xl border border-borde bg-white p-3 shadow-tarjeta md:px-3 md:pb-0 md:pt-1 '
  + 'dark:border-slate-700 dark:bg-slate-900';
