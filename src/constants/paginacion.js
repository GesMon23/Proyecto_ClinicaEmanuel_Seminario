// Estilo de la paginación de las tablas (DESIGN.md, "DataTables"): una cápsula gris claro con « » en primario,
// los números en primario y la página actual en un cuadro sólido primario con sombra verde.
// Las flechas llevan el texto "Anterior"/"Siguiente" oculto (sr-only) para lectores de pantalla.

export const PAG_CAPSULA =
  'mx-auto flex w-fit max-w-full flex-wrap items-center justify-center gap-1 rounded-xl bg-[#EFEFEF] p-1.5 dark:bg-slate-800';

export const PAG_FLECHA =
  'inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-green-700 transition-colors '
  + 'hover:bg-green-700 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-green-500 '
  + 'disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-green-700 '
  + 'dark:text-green-400 dark:hover:bg-green-700 dark:hover:text-white dark:disabled:hover:text-green-400';

const PAG_NUMERO =
  'min-h-[44px] min-w-[44px] rounded-lg px-3 font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-green-500';

export const PAG_ACTUAL = `${PAG_NUMERO} bg-green-700 text-white shadow-activo dark:bg-green-600 dark:shadow-none`;

export const PAG_OTRA = `${PAG_NUMERO} text-green-700 hover:bg-white dark:text-slate-300 dark:hover:bg-slate-700`;
