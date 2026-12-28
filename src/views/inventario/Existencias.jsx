import React, { useDeferredValue, useState } from 'react';
import { cn } from '@/utils/cn';
import { ALERTAS, alertasDe, cargarExistencias, fecha, filtrarExistencias } from './inventario';
import { Campo, MensajeError, Tabla, Titulo } from './componentes';
import { useDatos } from './useDatos';

const ROJO = 'bg-peligro-suave text-peligro-oscuro dark:bg-red-900/40 dark:text-red-200';
const AMARILLO = 'bg-advertencia-suave text-advertencia-oscuro dark:bg-amber-900/40 dark:text-amber-200';
const COLOR = { agotado: ROJO, vencida: ROJO, minimo: AMARILLO, porVencer: AMARILLO };

const Alertas = ({ articulo }) => {
  const alertas = alertasDe(articulo);
  if (!alertas.length) return <span className="text-texto dark:text-slate-400">Sin alertas</span>;
  return (
    <span className="flex flex-wrap gap-1">
      {alertas.map((a) => <span key={a} className={cn('rounded-full px-2 py-0.5 text-xs font-medium', COLOR[a])}>{ALERTAS[a]}</span>)}
    </span>
  );
};

const COLUMNAS = [
  { titulo: 'Código', valor: (a) => a.codigo },
  { titulo: 'Artículo', valor: (a) => a.nombre, ajusta: true },
  { titulo: 'Categoría', valor: (a) => a.categoria },
  { titulo: 'Disponible', valor: (a) => a.disponible, numero: true },
  { titulo: 'Unidad', valor: (a) => a.unidad },
  { titulo: 'Mínimo', valor: (a) => a.existencia_minima, numero: true },
  { titulo: 'Vencido', valor: (a) => a.vencida, numero: true },
  { titulo: 'Próximo vencimiento', valor: (a) => fecha(a.proximo_vencimiento) || '-' },
  { titulo: 'Alertas', valor: (a) => <Alertas articulo={a} />, ajusta: true },
];

export default function Existencias() {
  const { datos, cargando, error } = useDatos(cargarExistencias, []);
  const [texto, setTexto] = useState('');
  const [alerta, setAlerta] = useState('');
  const visibles = filtrarExistencias(datos, useDeferredValue(texto), alerta);

  return (
    <>
      <Titulo detalle="Lo vencido no cuenta como disponible.">Existencias</Titulo>
      <MensajeError>{error}</MensajeError>
      <div className="mb-4 grid grid-cols-1 gap-4 md:grid-cols-2">
        <Campo etiqueta="Buscar artículo" value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Código, nombre o categoría" />
        <Campo etiqueta="Mostrar" como="select" value={alerta} onChange={(e) => setAlerta(e.target.value)}>
          <option value="">Todos los artículos</option>
          {Object.entries(ALERTAS).map(([clave, nombre]) => <option key={clave} value={clave}>{nombre}</option>)}
        </Campo>
      </div>
      <Tabla etiqueta="Existencias" columnas={COLUMNAS} filas={visibles} clave={(a) => a.id_articulo} cargando={cargando} vacio="No hay artículos que mostrar." />
    </>
  );
}
