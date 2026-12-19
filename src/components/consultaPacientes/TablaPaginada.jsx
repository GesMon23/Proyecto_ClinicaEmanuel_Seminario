import React from 'react';
import { ChevronsLeft, ChevronsRight } from 'lucide-react';
import { usePaginacion } from './usePaginacion';
import { PAG_FLECHA } from '@/constants/paginacion';
import TablaDesplazable from '@/components/TablaDesplazable';

const TH = 'whitespace-nowrap px-6 py-3 text-left text-sm font-semibold text-titulo dark:text-gray-300';
const TD = 'px-6 py-4 whitespace-nowrap text-sm text-titulo dark:text-gray-200';

// Tabla con buscador, filas por página y paginación (el patrón de todas las pestañas de la ficha).
//   columnas: [{ titulo, celda: (fila, indiceGlobal) => nodo }]  · claves: campos donde busca el filtro
export default function TablaPaginada({
  id, marcador, items, claves, columnas, filaKey,
  tamanos = [5, 10, 20, 50], altoMax, vacio = 'Sin registros por el momento',
}) {
  const p = usePaginacion(items, claves);
  const desplazamiento = (p.pagina - 1) * p.tamano;

  return (
    <div id={`panel-${id}`} role="tabpanel" className="w-full mb-8">
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between mb-3">
        {/* Ancho completo en el celular (antes se salía de la tarjeta) y 44 px de alto para el dedo */}
        <input
          className="min-h-[44px] w-full min-w-0 border border-borde-campo rounded-lg px-3 py-2 text-sm sm:w-72 dark:border-slate-600 dark:bg-slate-900 dark:text-gray-200"
          placeholder={marcador}
          value={p.busqueda}
          onChange={(e) => p.setBusqueda(e.target.value)}
        />
        <div className="flex items-center gap-2">
          <span className="text-sm dark:text-gray-300">Filas por página:</span>
          <select
            className="min-h-[44px] border border-borde-campo rounded-lg px-2 py-1 text-sm dark:border-slate-600 dark:bg-slate-900 dark:text-gray-200"
            value={p.tamano}
            onChange={(e) => p.setTamano(parseInt(e.target.value) || 10)}
          >
            {tamanos.map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
        </div>
      </div>
      {/* Se desplaza a lo ancho en todos los tamaños: antes, desde 768 px se cortaba sin poder ver las últimas columnas */}
      <TablaDesplazable
        etiqueta="Historial"
        className="rounded-2xl border border-borde dark:border-gray-700 bg-white dark:bg-slate-800 shadow-sm"
        style={altoMax ? { maxHeight: altoMax, overflowY: 'auto' } : undefined}
      >
        <table className="min-w-full divide-y divide-borde dark:divide-gray-700">
          <thead className="bg-fila-alterna dark:bg-slate-700" style={altoMax ? { position: 'sticky', top: 0, zIndex: 1 } : undefined}>
            <tr>
              {columnas.map((c) => <th key={c.titulo} scope="col" className={TH}>{c.titulo}</th>)}
            </tr>
          </thead>
          <tbody className="bg-white dark:bg-slate-800 divide-y divide-borde dark:divide-gray-700">
            {p.visibles.length > 0 ? (
              p.visibles.map((fila, i) => (
                <tr key={filaKey ? filaKey(fila, i) : i} className="hover:bg-fila-alterna dark:hover:bg-slate-700">
                  {columnas.map((c) => (
                    <td key={c.titulo} className={TD}>{c.celda(fila, desplazamiento + i)}</td>
                  ))}
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={columnas.length} className="px-6 py-4 text-center text-sm text-texto dark:text-gray-400">{vacio}</td>
              </tr>
            )}
          </tbody>
        </table>
      </TablaDesplazable>
      <div className="flex flex-wrap items-center justify-between gap-3 mt-4">
        <span className="text-sm text-texto dark:text-gray-300">Página {p.pagina} de {p.totalPaginas}</span>
        <div className="flex items-center gap-1 rounded-xl bg-[#EFEFEF] p-1.5 dark:bg-slate-800">
          <button className={PAG_FLECHA} title="Anterior" onClick={() => p.setPagina(Math.max(1, p.pagina - 1))} disabled={p.pagina <= 1}><ChevronsLeft size={20} aria-hidden="true" /><span className="sr-only">Anterior</span></button>          <button className={PAG_FLECHA} title="Siguiente" onClick={() => p.setPagina(Math.min(p.totalPaginas, p.pagina + 1))} disabled={p.pagina >= p.totalPaginas}><ChevronsRight size={20} aria-hidden="true" /><span className="sr-only">Siguiente</span></button>
        </div>
      </div>
    </div>
  );
}

export const BotonDetalle = ({ onClick }) => (
  <button type="button" className="px-3 py-1 rounded-lg bg-blue-600 hover:bg-blue-700 text-white" onClick={onClick}>Ver detalle</button>
);
