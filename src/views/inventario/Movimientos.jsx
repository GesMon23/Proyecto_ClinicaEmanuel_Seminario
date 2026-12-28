import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronsLeft, ChevronsRight } from 'lucide-react';
import { BOTON_LIMPIAR, BOTON_PRINCIPAL } from '@/constants/botones';
import { PAG_CAPSULA, PAG_FLECHA } from '@/constants/paginacion';
import { cn } from '@/utils/cn';
import { cargarMovimientos, fechaHora, legible, mensajeDeError } from './inventario';
import { Campo, MensajeError, Tabla, Titulo } from './componentes';

const VACIOS = { desde: '', hasta: '', tipo: '', texto: '' };

const Cantidad = ({ valor }) => (
  <span className={cn('font-semibold', valor > 0 ? 'text-exito-oscuro dark:text-green-400' : 'text-peligro-oscuro dark:text-red-400')}>
    {valor > 0 ? `+${valor}` : valor}
  </span>
);

const detalleDe = (m) => [
  m.destino && `Destino: ${m.destino}`,
  m.proveedor && `Proveedor: ${m.proveedor}`,
  m.documento && `Doc.: ${m.documento}`,
  m.costo_unitario && `Costo: Q${m.costo_unitario}`,
  m.observaciones,
].filter(Boolean).join(' · ') || '-';

const COLUMNAS = [
  { titulo: 'Fecha y hora', valor: (m) => fechaHora(m.fecha) },
  { titulo: 'Tipo', valor: (m) => legible(m.tipo) },
  {
    titulo: 'Registrado por',
    valor: (m) => (
      <>
        <span className="block font-semibold">{m.nombre_usuario}</span>
        <span className="block text-xs text-texto dark:text-slate-400">{m.empleado}</span>
      </>
    ),
  },
  { titulo: 'Motivo', valor: (m) => legible(m.motivo) },
  { titulo: 'Artículo', valor: (m) => m.nombre, ajusta: true },
  { titulo: 'Lote', valor: (m) => m.lote || '-' },
  { titulo: 'Cantidad', valor: (m) => <Cantidad valor={m.cantidad} />, numero: true },
  { titulo: 'Quedó en el lote', valor: (m) => m.existencia_final, numero: true },
  { titulo: 'Detalle', valor: detalleDe, ajusta: true },
];

// Historial de la bodega: quién registró cada entrada, salida o ajuste. Se filtra y pagina en el servidor.
export default function Movimientos() {
  const [filtros, setFiltros] = useState(VACIOS);
  const [consulta, setConsulta] = useState({ filtros: VACIOS, pagina: 1 });
  const [resultado, setResultado] = useState({ filas: [], total: 0, paginas: 0 });
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const ultima = useRef(0);

  // Si se cambia de búsqueda antes de que responda la anterior, solo cuenta la última
  const consultar = useCallback(async ({ filtros: f, pagina }) => {
    const turno = ++ultima.current;
    setCargando(true);
    setError('');
    try {
      const datos = await cargarMovimientos(f, pagina);
      if (turno === ultima.current) setResultado(datos);
    } catch (e) {
      if (turno === ultima.current) setError(mensajeDeError(e, 'No fue posible cargar los movimientos.'));
    } finally {
      if (turno === ultima.current) setCargando(false);
    }
  }, []);
  useEffect(() => { consultar(consulta); }, [consulta, consultar]);

  const campo = (nombre) => ({ value: filtros[nombre], onChange: (e) => setFiltros((f) => ({ ...f, [nombre]: e.target.value })) });
  const irA = (pagina) => setConsulta((c) => ({ ...c, pagina }));

  return (
    <>
      <Titulo detalle="Los movimientos no se editan ni se borran. Un error se corrige en Conteo físico.">Movimientos</Titulo>
      <form
        className="mb-4 grid grid-cols-1 gap-4 md:grid-cols-4"
        onSubmit={(e) => { e.preventDefault(); setConsulta({ filtros, pagina: 1 }); }}
      >
        <Campo etiqueta="Desde" type="date" max={filtros.hasta || undefined} {...campo('desde')} />
        <Campo etiqueta="Hasta" type="date" min={filtros.desde || undefined} {...campo('hasta')} />
        <Campo etiqueta="Tipo" como="select" {...campo('tipo')}>
          <option value="">Todos</option>
          {['ENTRADA', 'SALIDA', 'AJUSTE'].map((t) => <option key={t} value={t}>{legible(t)}</option>)}
        </Campo>
        <Campo etiqueta="Artículo, lote o usuario" maxLength={200} {...campo('texto')} />
        <div className="flex flex-wrap gap-3 md:col-span-4">
          <button type="submit" className={BOTON_PRINCIPAL}>Buscar</button>
          <button type="button" className={BOTON_LIMPIAR} onClick={() => { setFiltros(VACIOS); setConsulta({ filtros: VACIOS, pagina: 1 }); }}>Limpiar</button>
        </div>
      </form>
      <MensajeError>{error}</MensajeError>
      <Tabla etiqueta="Movimientos" columnas={COLUMNAS} filas={resultado.filas} clave={(m) => m.id_detalle} cargando={cargando} vacio="No hay movimientos con esos filtros." />

      {/* Sin un botón por página: el historial crece sin límite */}
      {resultado.paginas > 1 && (
        <div className={cn(PAG_CAPSULA, 'mt-4')}>
          <button type="button" className={PAG_FLECHA} disabled={cargando || consulta.pagina === 1} onClick={() => irA(consulta.pagina - 1)} title="Anterior">
            <ChevronsLeft size={20} aria-hidden="true" /><span className="sr-only">Anterior</span>
          </button>
          <span className="px-3 text-sm font-medium text-titulo dark:text-slate-200">Página {consulta.pagina} de {resultado.paginas}</span>
          <button type="button" className={PAG_FLECHA} disabled={cargando || consulta.pagina >= resultado.paginas} onClick={() => irA(consulta.pagina + 1)} title="Siguiente">
            <ChevronsRight size={20} aria-hidden="true" /><span className="sr-only">Siguiente</span>
          </button>
        </div>
      )}
    </>
  );
}
