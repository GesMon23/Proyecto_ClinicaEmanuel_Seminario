import { useDeferredValue, useEffect, useMemo, useState } from 'react';

const texto = (v) => (v ?? '').toString().toLowerCase();

// Búsqueda por columnas y paginación de una lista en memoria
export function usePaginacion(items, claves, tamanoInicial = 10) {
  const [busqueda, setBusqueda] = useState('');
  const [pagina, setPagina] = useState(1);
  const [tamano, setTamano] = useState(tamanoInicial);

  useEffect(() => { setPagina(1); }, [busqueda, tamano]);

  // El campo de búsqueda se actualiza al instante; el filtrado va con el valor diferido, así escribir no se traba
  // con listas largas
  const busquedaDiferida = useDeferredValue(busqueda);
  const filtrados = useMemo(() => {
    if (!busquedaDiferida) return items;
    const q = busquedaDiferida.toLowerCase();
    return items.filter((it) => claves.some((k) => texto(it[k]).includes(q)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items, busquedaDiferida]);

  const totalPaginas = Math.max(1, Math.ceil(filtrados.length / tamano));
  const visibles = useMemo(() => filtrados.slice((pagina - 1) * tamano, pagina * tamano), [filtrados, pagina, tamano]);

  return { busqueda, setBusqueda, pagina, setPagina, tamano, setTamano, totalPaginas, visibles };
}
