import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { cn } from '@/utils/cn';

// Contenedor de una tabla más ancha que la pantalla (celular, tablet). Se desplaza a lo ancho, como antes, pero deja
// ver que hay más: una sombra en el borde hacia donde queda tabla y, en el celular, la etiqueta "Desliza →" hasta que
// se desplaza por primera vez. En el celular las barras de desplazamiento casi no se ven.
// Con el teclado: se enfoca con Tab y se desplaza con las flechas.
export default function TablaDesplazable({ children, className, style, etiqueta = 'Tabla' }) {
  const ref = useRef(null);
  const [lados, setLados] = useState({ izquierda: false, derecha: false });

  const medir = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    const nuevo = { izquierda: el.scrollLeft > 2, derecha: max > 2 && el.scrollLeft < max - 2 };
    setLados((antes) => (antes.izquierda === nuevo.izquierda && antes.derecha === nuevo.derecha ? antes : nuevo));
  }, []);

  // Las filas llegan después (carga, paginación, filtros): se vuelve a medir en cada dibujo
  useLayoutEffect(medir);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    el.addEventListener('scroll', medir, { passive: true });
    const observador = new ResizeObserver(medir);
    observador.observe(el);
    return () => {
      el.removeEventListener('scroll', medir);
      observador.disconnect();
    };
  }, [medir]);

  const desplazable = lados.izquierda || lados.derecha;
  return (
    <div className="relative">
      <div
        ref={ref}
        className={cn('overflow-x-auto focus:outline-none focus-visible:ring-2 focus-visible:ring-green-500', className)}
        style={style}
        role={desplazable ? 'region' : undefined}
        aria-label={desplazable ? `${etiqueta} (se desplaza a lo ancho)` : undefined}
        tabIndex={desplazable ? 0 : undefined}
      >
        {children}
      </div>
      <div
        aria-hidden="true"
        className={cn('pointer-events-none absolute inset-y-0 left-0 w-6 bg-gradient-to-r from-slate-900/15 to-transparent transition-opacity dark:from-black/50',
          lados.izquierda ? 'opacity-100' : 'opacity-0')}
      />
      <div
        aria-hidden="true"
        className={cn('pointer-events-none absolute inset-y-0 right-0 w-6 bg-gradient-to-l from-slate-900/15 to-transparent transition-opacity dark:from-black/50',
          lados.derecha ? 'opacity-100' : 'opacity-0')}
      />
      {lados.derecha && !lados.izquierda && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-2 top-2 rounded-full bg-green-700 px-2.5 py-1 text-xs font-medium text-white shadow-flotante md:hidden dark:bg-green-600"
        >
          Desliza →
        </span>
      )}
    </div>
  );
}
