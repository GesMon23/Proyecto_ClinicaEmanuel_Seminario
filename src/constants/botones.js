// Estilos comunes de los botones de acción, tomados de los botones Buscar y Limpiar de Consulta Pacientes.
// Colores de DESIGN.md: green-700 es el primario oscuro (#467526) y red-600 el peligro (#D81E42).
// Uso: className={BOTON_PRINCIPAL}, o cn(BOTON_PRINCIPAL, 'w-full sm:w-auto') para sumar clases de ubicación.

// Buscar, Guardar, Registrar, Actualizar, Confirmar...
export const BOTON_PRINCIPAL =
  'inline-flex min-h-[44px] items-center justify-center gap-2 bg-green-700 hover:bg-green-800 hover:shadow-activo ' +
  'disabled:bg-gray-300 disabled:text-gray-600 disabled:shadow-none ' +
  'disabled:cursor-not-allowed text-white text-base font-semibold py-2.5 px-5 rounded-lg shadow-sm transition ' +
  'focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 focus:ring-offset-white ' +
  'dark:bg-green-600 dark:hover:bg-green-700 dark:hover:shadow-none dark:disabled:bg-gray-600 dark:focus:ring-offset-slate-900';

// Limpiar
export const BOTON_LIMPIAR =
  'inline-flex min-h-[44px] items-center justify-center gap-2 bg-red-600 hover:bg-red-700 disabled:bg-gray-300 disabled:text-gray-600 ' +
  'disabled:cursor-not-allowed text-white text-base font-semibold py-2.5 px-5 rounded-lg shadow-sm transition-colors ' +
  'focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 focus:ring-offset-white ' +
  'dark:bg-red-600 dark:hover:bg-red-700 dark:disabled:bg-gray-600 dark:focus:ring-offset-slate-900';
