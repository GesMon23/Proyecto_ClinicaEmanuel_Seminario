// Estilos comunes de los campos (DESIGN.md: ≈ 50 px de alto, radio de 6 px, borde de campo y foco verde primario).
// Sirve para input, select y textarea; los deshabilitados/solo lectura se ven grises.

export const ETIQUETA = 'block text-[15px] font-medium text-titulo dark:text-slate-200';

export const CAMPO =
  'mt-2 block min-h-[50px] w-full rounded-md border border-borde-campo bg-white px-4 py-2 text-titulo placeholder:text-texto-tenue '
  + 'transition-colors focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-100 '
  + 'disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500 '
  + 'dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:ring-green-900';
