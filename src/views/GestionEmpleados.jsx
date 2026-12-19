import React, { useEffect, useMemo, useState } from 'react';
import logoClinica from '@/assets/logoClinica2.webp';
import api from '@/config/api';
import { BOTON_PRINCIPAL } from '@/constants/botones';
import { PAG_ACTUAL, PAG_CAPSULA, PAG_FLECHA, PAG_OTRA } from '@/constants/paginacion';
import { ChevronsLeft, ChevronsRight } from 'lucide-react';

import { CAMPO, ETIQUETA } from '@/constants/formularios';
import { CargandoFila } from '@/components/Cargando';
import TablaDesplazable from '@/components/TablaDesplazable';
const GestionEmpleados = () => {
  const [empleados, setEmpleados] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [q, setQ] = useState('');
  const [editing, setEditing] = useState(null); // objeto empleado en edición
  const [showEdit, setShowEdit] = useState(false);
  const [editSubmitting] = useState(false);
  const [confirmAction, setConfirmAction] = useState(null); // { tipo: 'editar'|'estado', payload: {...} }
  const [confirmPassword, setConfirmPassword] = useState('');
  const [confirmError, setConfirmError] = useState('');
  // Paginación
  const [paginaActual, setPaginaActual] = useState(1);
  const [filasPorPagina] = useState(10);

  useEffect(() => {
    const fetchEmpleados = async () => {
      setLoading(true);
      setError('');
      try {
        // Nota: endpoint pendiente en backend. Este GET intentará /empleados.
        // Si no existe, se manejará el error y se mostrará mensaje amigable.
        const res = await api.get('/empleados');
        setEmpleados(Array.isArray(res.data) ? res.data : []);
      } catch (e) {
        console.warn('API empleados no disponible aún:', e?.message || e);
        setError('Aún no hay un endpoint de listado de empleados disponible. Mostrando vista de ejemplo.');
        setEmpleados([]);
      } finally {
        setLoading(false);
      }
    };
    fetchEmpleados();
  }, []);

  const filtrados = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return empleados;
    return empleados.filter((e) => {
      const nombre = `${e.primer_nombre || ''} ${e.segundo_nombre || ''} ${e.otros_nombres || ''} ${e.primer_apellido || ''} ${e.segundo_apellido || ''}`.toLowerCase();
      return (
        String(e.dpi || '').toLowerCase().includes(term) ||
        nombre.includes(term) ||
        String(e.telefono || '').toLowerCase().includes(term) ||
        String(e.email || '').toLowerCase().includes(term)
      );
    });
  }, [empleados, q]);

  const refresh = async () => {
    try {
      setLoading(true);
      const res = await api.get('/empleados');
      setEmpleados(Array.isArray(res.data) ? res.data : []);
    } catch (e) {
      console.warn('No se pudo refrescar empleados:', e?.message || e);
    } finally {
      setLoading(false);
    }
  };

  const openEdit = (emp) => {
    setEditing({ ...emp, _originalDpi: emp.dpi });
    setShowEdit(true);
  };

  const closeEdit = () => {
    setShowEdit(false);
    setEditing(null);
  };

  const startConfirm = (tipo, payload) => {
    setConfirmPassword('');
    setConfirmError('');
    setConfirmAction({ tipo, payload });
  };

  const closeConfirm = () => {
    setConfirmAction(null);
    setConfirmPassword('');
    setConfirmError('');
  };

  // Datos paginados
  const totalPaginas = useMemo(() => Math.max(1, Math.ceil(filtrados.length / filasPorPagina)), [filtrados.length, filasPorPagina]);
  const empleadosPaginados = useMemo(
    () => filtrados.slice((paginaActual - 1) * filasPorPagina, paginaActual * filasPorPagina),
    [filtrados, paginaActual, filasPorPagina]
  );

  const doConfirmed = async () => {
    if (!confirmAction) return;
    setConfirmError('');
    try {
      // 1) usuario actual
      const me = await api.get('/auth/me');
      const usuario = me?.data?.nombre_usuario || String(me?.data?.id_usuario || '');
      if (!usuario) throw new Error('Sesión inválida. Inicia sesión nuevamente.');
      if (!confirmPassword) {
        setConfirmError('Ingresa tu contraseña.');
        return;
      }
      // 2) confirmar contraseña
      await api.post('/auth/confirm-password', { usuario, password: confirmPassword });

      // 3) ejecutar acción
      if (confirmAction.tipo === 'estado') {
        const { dpi, activo } = confirmAction.payload;
        await api.patch(`/empleados/${encodeURIComponent(dpi)}/estado`, { activo });
        await refresh();
      } else if (confirmAction.tipo === 'editar') {
        const { dpi, data } = confirmAction.payload;
        await api.put(`/empleados/${encodeURIComponent(dpi)}`, data);
        await refresh();
        closeEdit();
      }
      closeConfirm();
    } catch (e) {
      setConfirmError(e.message || 'Error al confirmar la acción');
    }
  };

  return (
    <div className="w-full px-0 sm:px-4 md:px-8">
      <div className="w-full">
        <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-tarjeta mt-8 w-full">
          <div className="p-3 sm:p-6 min-w-0">
            {/* Encabezado */}
            <div className="w-full text-center mb-6">
              <div className="flex items-center justify-center gap-6 flex-wrap">
                <img
                  src={logoClinica}
                  alt="Logo Clínica"
                  className="h-[160px] max-w-[260px] object-contain bg-white rounded-2xl shadow-tarjeta p-2 dark:bg-slate-800"
                />
                <span className="text-3xl font-semibold text-titulo dark:text-white mb-4">
                  Gestión de Empleados
                </span>
              </div>
              <hr className="mt-4 border-borde-campo dark:border-gray-600" />
            </div>

            {/* Controles */}
            <div className="flex flex-col md:flex-row gap-3 md:items-center md:justify-between mb-4">
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Buscar por DPI, nombre, teléfono o email"
                className="w-full md:max-w-md rounded-lg border border-borde-campo dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-titulo dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-green-600"
              />
              <div className="text-sm text-texto dark:text-slate-400">
                {filtrados.length} registro(s)
              </div>
            </div>

            {error && (
              <div className="mb-4 p-3 rounded-lg border border-advertencia/30 bg-advertencia-suave text-advertencia-oscuro dark:border-amber-700 dark:bg-amber-900/20 dark:text-amber-300">
                {error}
              </div>
            )}

            {/* Tabla */}
            <div className="bg-white dark:bg-slate-800 shadow-tarjeta overflow-hidden sm:rounded-lg">
            <TablaDesplazable>
              <table className="min-w-full divide-y divide-borde dark:divide-gray-700">
                <thead className="bg-fila-alterna dark:bg-slate-700">
                  <tr>
                    <th scope="col" className="whitespace-nowrap px-6 py-3 text-left text-sm font-semibold text-titulo dark:text-gray-300">ID</th>
                    <th scope="col" className="whitespace-nowrap px-6 py-3 text-left text-sm font-semibold text-titulo dark:text-gray-300">DPI</th>
                    <th scope="col" className="whitespace-nowrap px-6 py-3 text-left text-sm font-semibold text-titulo dark:text-gray-300">Nombre</th>
                    <th scope="col" className="whitespace-nowrap px-6 py-3 text-left text-sm font-semibold text-titulo dark:text-gray-300">Teléfono</th>
                    <th scope="col" className="whitespace-nowrap px-6 py-3 text-left text-sm font-semibold text-titulo dark:text-gray-300">Email</th>
                    <th scope="col" className="whitespace-nowrap px-6 py-3 text-left text-sm font-semibold text-titulo dark:text-gray-300">Estado</th>
                    <th scope="col" className="whitespace-nowrap px-6 py-3 text-left text-sm font-semibold text-titulo dark:text-gray-300">Acciones</th>
                  </tr>
                </thead>
                <tbody className="bg-white dark:bg-slate-800 divide-y divide-borde dark:divide-gray-700">
                  {loading ? (
                    <CargandoFila colSpan={7} texto="Cargando empleados..." />
                  ) : filtrados.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-6 py-4 text-center text-sm text-texto dark:text-gray-400">No hay empleados para mostrar.</td>
                    </tr>
                  ) : (
                    empleadosPaginados.map((e) => {
                      const nombre = `${e.primer_nombre || ''} ${e.segundo_nombre || ''} ${e.otros_nombres || ''} ${e.primer_apellido || ''} ${e.segundo_apellido || ''}`.replace(/\s+/g, ' ').trim();
                      return (
                        <tr key={e.dpi} className="hover:bg-fila-alterna dark:hover:bg-slate-700">
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-blue-600 dark:text-blue-400">{e.id_empleado}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-texto dark:text-gray-400">{e.dpi}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-titulo dark:text-gray-200">{nombre || '—'}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-texto dark:text-gray-400">{e.telefono || '—'}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-texto dark:text-gray-400">{e.email || '—'}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm">
                            <span className={`px-2 py-0.5 rounded-lg text-xs font-medium ${e.activo === false ? 'bg-red-100 text-peligro-oscuro dark:bg-red-900/30 dark:text-red-300' : 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300'}`}>
                              {e.activo === false ? 'Inactivo' : 'Activo'}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm">
                            <div className="flex gap-2">
                              <button
                                type="button"
                                disabled={e.activo === false}
                                title={e.activo === false ? 'Empleado inactivo' : 'Editar empleado'}
                                className={`px-3 py-1.5 rounded-lg border text-sm ${
                                  e.activo === false
                                    ? 'border-borde dark:border-slate-700 text-texto-tenue dark:text-slate-500 bg-fila-alterna dark:bg-slate-800 cursor-not-allowed'
                                    : 'border-borde-campo dark:border-slate-700 text-titulo dark:text-slate-200 hover:bg-fila-alterna dark:hover:bg-slate-800'
                                }`}
                                onClick={() => e.activo !== false && openEdit(e)}
                              >
                                Editar
                              </button>
                              <button
                                type="button"
                                className="px-3 py-1.5 rounded-lg bg-green-700 text-white hover:bg-green-800 text-sm"
                                onClick={() => startConfirm('estado', { dpi: e.dpi, activo: !e.activo })}
                              >
                                {e.activo === false ? 'Activar' : 'Inactivar'}
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </TablaDesplazable>
            </div>
            {/* Paginación (estilo ConsultaNutricion) */}
            {totalPaginas > 1 && (
              <div className={`${PAG_CAPSULA} mt-6`}>
                <button
                  className={PAG_FLECHA}
                  title="Anterior"
                  disabled={paginaActual === 1}
                  onClick={() => setPaginaActual(paginaActual - 1)}
                >
                  <ChevronsLeft size={20} aria-hidden="true" /><span className="sr-only">Anterior</span>
                </button>
                {[...Array(totalPaginas)].map((_, i) => (
                  <button
                    key={i}
                    className={paginaActual === i + 1 ? PAG_ACTUAL : PAG_OTRA}
                    aria-current={paginaActual === i + 1 ? 'page' : undefined}
                    onClick={() => setPaginaActual(i + 1)}
                  >
                    {i + 1}
                  </button>
                ))}
                <button
                  className={PAG_FLECHA}
                  title="Siguiente"
                  disabled={paginaActual === totalPaginas}
                  onClick={() => setPaginaActual(paginaActual + 1)}
                >
                  <ChevronsRight size={20} aria-hidden="true" /><span className="sr-only">Siguiente</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modal Edición */}
      {showEdit && editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white dark:bg-slate-900 rounded-lg shadow-flotante w-full max-w-2xl p-6">
            <h3 className="text-xl font-semibold text-titulo dark:text-slate-100 mb-4">Editar empleado</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className={ETIQUETA}>ID Empleado</label>
                <input value={editing.id_empleado ?? ''} disabled className={CAMPO} />
              </div>
              <div>
                <label className={ETIQUETA}>DPI</label>
                <input value={editing.dpi || ''} onChange={(e)=>setEditing(v=>({...v, dpi:e.target.value}))} className={CAMPO} />
              </div>
              <div>
                <label className={ETIQUETA}>Primer Nombre</label>
                <input value={editing.primer_nombre || ''} onChange={(e)=>setEditing(v=>({...v, primer_nombre:e.target.value}))} className={CAMPO} />
              </div>
              <div>
                <label className={ETIQUETA}>Segundo Nombre</label>
                <input value={editing.segundo_nombre || ''} onChange={(e)=>setEditing(v=>({...v, segundo_nombre:e.target.value}))} className={CAMPO} />
              </div>
              <div>
                <label className={ETIQUETA}>Otros Nombres</label>
                <input value={editing.otros_nombres || ''} onChange={(e)=>setEditing(v=>({...v, otros_nombres:e.target.value}))} className={CAMPO} />
              </div>
              <div>
                <label className={ETIQUETA}>Primer Apellido</label>
                <input value={editing.primer_apellido || ''} onChange={(e)=>setEditing(v=>({...v, primer_apellido:e.target.value}))} className={CAMPO} />
              </div>
              <div>
                <label className={ETIQUETA}>Segundo Apellido</label>
                <input value={editing.segundo_apellido || ''} onChange={(e)=>setEditing(v=>({...v, segundo_apellido:e.target.value}))} className={CAMPO} />
              </div>
              <div>
                <label className={ETIQUETA}>Apellido Casada</label>
                <input value={editing.apellido_casada || ''} onChange={(e)=>setEditing(v=>({...v, apellido_casada:e.target.value}))} className={CAMPO} />
              </div>
              <div>
                <label className={ETIQUETA}>Fecha Ingreso</label>
                <input type="date" value={editing.fecha_ingreso || ''} onChange={(e)=>setEditing(v=>({...v, fecha_ingreso:e.target.value}))} className={CAMPO} />
              </div>
              <div className="md:col-span-2">
                <label className={ETIQUETA}>Dirección</label>
                <textarea value={editing.direccion || ''} onChange={(e)=>setEditing(v=>({...v, direccion:e.target.value}))} rows={2} className={CAMPO} />
              </div>
              <div>
                <label className={ETIQUETA}>Teléfono</label>
                <input value={editing.telefono || ''} onChange={(e)=>setEditing(v=>({...v, telefono:e.target.value}))} className={CAMPO} />
              </div>
              <div>
                <label className={ETIQUETA}>Email</label>
                <input type="email" value={editing.email || ''} onChange={(e)=>setEditing(v=>({...v, email:e.target.value}))} className={CAMPO} />
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button type="button" onClick={closeEdit} className="px-4 py-2 rounded-lg border border-borde-campo dark:border-slate-700 text-titulo dark:text-slate-200 hover:bg-fila-alterna dark:hover:bg-slate-800">Cancelar</button>
              <button
                type="button"
                disabled={editSubmitting}
                onClick={() => startConfirm('editar', { dpi: editing._originalDpi || editing.dpi, data: {
                  dpi: editing.dpi,
                  primer_nombre: editing.primer_nombre,
                  segundo_nombre: editing.segundo_nombre,
                  otros_nombres: editing.otros_nombres,
                  primer_apellido: editing.primer_apellido,
                  segundo_apellido: editing.segundo_apellido,
                  apellido_casada: editing.apellido_casada,
                  fecha_ingreso: editing.fecha_ingreso,
                  direccion: editing.direccion,
                  telefono: editing.telefono,
                  email: editing.email,
                } })}
                className={BOTON_PRINCIPAL}
              >
                Guardar cambios
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Confirmación */}
      {confirmAction && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white dark:bg-slate-900 rounded-lg shadow-flotante w-full max-w-md p-6">
            <h3 className="text-xl font-semibold text-titulo dark:text-slate-100 mb-2">Confirmar acción</h3>
            <p className="text-texto dark:text-slate-300 mb-4">
              {confirmAction.tipo === 'estado' ? 'Confirma tu contraseña para cambiar el estado del empleado.' : 'Confirma tu contraseña para guardar los cambios.'}
            </p>
            <label className={ETIQUETA}>Contraseña</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className={CAMPO}
            />
            {confirmError && (
              <div className="mt-2 p-2 rounded-lg border border-peligro/30 bg-peligro-suave text-peligro-oscuro dark:border-red-700 dark:bg-red-900/20 dark:text-red-300">
                {confirmError}
              </div>
            )}
            <div className="flex justify-end gap-3 mt-6">
              <button type="button" onClick={closeConfirm} className="px-4 py-2 rounded-lg border border-borde-campo dark:border-slate-700 text-titulo dark:text-slate-200 hover:bg-fila-alterna dark:hover:bg-slate-800">Cancelar</button>
              <button type="button" onClick={doConfirmed} className={BOTON_PRINCIPAL}>Confirmar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GestionEmpleados;
