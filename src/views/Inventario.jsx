import React from 'react';
import BarraPestanas from '@/components/BarraPestanas';
import { usePestanas } from '@/hooks/usePestanas';
import Existencias from './inventario/Existencias';
import Entradas from './inventario/Entradas';
import Salidas from './inventario/Salidas';
import Movimientos from './inventario/Movimientos';
import Articulos from './inventario/Articulos';
import Ajustes from './inventario/Ajustes';

const CONTENIDO = {
  existencias: Existencias, entradas: Entradas, salidas: Salidas, movimientos: Movimientos, articulos: Articulos, ajustes: Ajustes,
};

export default function Inventario() {
  const { visibles, activa, setActiva } = usePestanas('inventario');
  const Contenido = CONTENIDO[activa];

  return (
    <div className="w-full px-0 py-2 sm:px-4 sm:py-6">
      <div className="rounded-lg bg-white p-3 shadow-tarjeta dark:bg-slate-900 sm:p-6">
        <BarraPestanas pestanas={visibles} activa={activa} onCambio={setActiva} />
        {Contenido && <Contenido />}
      </div>
    </div>
  );
}
