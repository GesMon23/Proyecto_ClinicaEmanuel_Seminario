// Piezas comunes de las pestañas de Inventario.
import React, { useId } from 'react';
import { Trash2 } from 'lucide-react';
import { useAuth } from '@/contexts/auth-context';
import { CAMPO, ETIQUETA } from '@/constants/formularios';
import { cn } from '@/utils/cn';
import Cargando from '@/components/Cargando';
import TablaDesplazable from '@/components/TablaDesplazable';

export const Titulo = ({ children, detalle }) => (
  <div className="mb-6">
    <h2 className="text-2xl font-semibold text-titulo dark:text-white">{children}</h2>
    {detalle && <p className="mt-1 text-sm text-texto dark:text-slate-300">{detalle}</p>}
  </div>
);

// Etiqueta y control. como: 'input' (por defecto), 'select' o 'textarea'
export function Campo({ etiqueta, como = 'input', className, ...props }) {
  const Control = como;
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className={ETIQUETA}>{etiqueta}</label>
      <Control id={id} className={CAMPO} {...props} />
    </div>
  );
}

export const MensajeError = ({ children }) => (children ? (
  <div role="alert" className="my-4 rounded-lg border border-peligro/30 bg-peligro-suave p-3 text-peligro-oscuro dark:border-red-700 dark:bg-red-900/20 dark:text-red-300">
    {children}
  </div>
) : null);

// Deja claro a nombre de quién queda el movimiento (el servidor lo toma de la sesión)
export function RegistradoPor() {
  const { user } = useAuth() || {};
  return (
    <p className="text-sm text-texto dark:text-slate-300">
      Quedará registrado a nombre de <strong className="text-titulo dark:text-white">{user?.nombre_usuario || 'su usuario'}</strong>.
    </p>
  );
}

const CELDA = 'px-4 py-3 text-sm text-titulo dark:text-slate-200';

// columnas: [{ titulo, valor(fila), numero?, ajusta? }]. numero alinea a la derecha; ajusta permite varias líneas.
export function Tabla({ etiqueta, columnas, filas, clave, vacio, cargando }) {
  if (cargando) return <Cargando variante="lista" />;
  return (
    <div className="overflow-hidden rounded-lg border border-borde dark:border-slate-700">
      <TablaDesplazable etiqueta={etiqueta}>
        <table aria-label={etiqueta} className="min-w-full divide-y divide-borde dark:divide-slate-700">
          <thead className="bg-fila-alterna dark:bg-slate-800">
            <tr>
              {columnas.map((c) => (
                <th key={c.titulo} scope="col" className={cn(CELDA, 'whitespace-nowrap font-semibold', c.numero ? 'text-right' : 'text-left')}>{c.titulo}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-borde bg-white dark:divide-slate-700 dark:bg-slate-900">
            {filas.length === 0 && (
              <tr><td colSpan={columnas.length} className="px-4 py-6 text-center text-sm text-texto dark:text-slate-400">{vacio}</td></tr>
            )}
            {filas.map((f, i) => (
              <tr key={clave(f)} className="hover:bg-fila-alterna dark:hover:bg-slate-800">
                {columnas.map((c) => (
                  <td key={c.titulo} className={cn(CELDA, c.ajusta ? 'min-w-[14rem]' : 'whitespace-nowrap', c.numero && 'text-right tabular-nums')}>
                    {c.valor(f, i)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </TablaDesplazable>
    </div>
  );
}

export const BotonQuitar = ({ etiqueta, onClick }) => (
  <button
    type="button" onClick={onClick} aria-label={etiqueta} title="Quitar"
    className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-red-600 hover:bg-peligro-suave focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 dark:text-red-400 dark:hover:bg-red-900/30"
  >
    <Trash2 size={20} aria-hidden="true" />
  </button>
);
