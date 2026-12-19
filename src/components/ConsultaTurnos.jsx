import React, { useEffect, useState } from 'react';
import api from '../config/api';
import { Table, Form, Row, Col, Button, Card } from 'react-bootstrap';
import logoClinica from '@/assets/logoClinica2.webp';
import { BOTON_LIMPIAR, BOTON_PRINCIPAL } from '@/constants/botones';
import { PAG_ACTUAL, PAG_CAPSULA, PAG_FLECHA, PAG_OTRA } from '@/constants/paginacion';
import { ChevronsLeft, ChevronsRight } from 'lucide-react';
import { formatearFecha } from '@/utils/fechas';
import { CargandoFila } from '@/components/Cargando';

import TablaDesplazable from '@/components/TablaDesplazable';
const ConsultaTurnos = () => {
    const [turnos, setTurnos] = useState([]);
    const [filtros, setFiltros] = useState({ numeroafiliacion: '', fechaDesde: '', fechaHasta: '', clinica: '', estado: '' });
    const [clinicas, setClinicas] = useState([]);
    const [estados, setEstados] = useState([]);
    const [loading, setLoading] = useState(false);

    // Paginación
    const [paginaActual, setPaginaActual] = useState(1);
    const [filasPorPagina, setFilasPorPagina] = useState(5); // por defecto 5
    const totalPaginas = Math.ceil(turnos.length / filasPorPagina);
    const turnosPaginados = turnos.slice((paginaActual - 1) * filasPorPagina, paginaActual * filasPorPagina);

    const handlePaginaChange = (nuevaPagina) => {
        setPaginaActual(nuevaPagina);
    };

    useEffect(() => {
        fetchClinicas();
        fetchEstados();
        fetchTurnos();
    }, []);

    const fetchClinicas = async () => {
        try {
            const res = await api.get('/GclinicasT');
            setClinicas(res.data);
        } catch (err) {
            setClinicas([]);
        }
    };

    const fetchEstados = async () => {
        try {
            const res = await api.get('/GestadosTurnoT');
            setEstados(res.data || []);
        } catch (err) {
            setEstados([]);
        }
    };

    const fetchTurnos = async () => {
        setLoading(true);
        try {
            const params = {};
            if (filtros.numeroafiliacion) params.numeroafiliacion = filtros.numeroafiliacion;
            if (filtros.clinica) params.clinica = filtros.clinica;
            if (filtros.estado) params.estado = filtros.estado;
            const res = await api.get('/GturnosT', { params });
            let turnosFiltrados = res.data;
            // Filtrar por rango de fechas si están presentes
            if (filtros.fechaDesde) {
                turnosFiltrados = turnosFiltrados.filter(t => t.fecha >= filtros.fechaDesde);
            }
            if (filtros.fechaHasta) {
                turnosFiltrados = turnosFiltrados.filter(t => t.fecha <= filtros.fechaHasta);
            }
            setTurnos(turnosFiltrados);
        } catch (err) {
            setTurnos([]);
        }
        setLoading(false);
    };

    const handleChange = (e) => {
        setFiltros({ ...filtros, [e.target.name]: e.target.value });
    };

    const handleBuscar = (e) => {
        e.preventDefault();
        setPaginaActual(1); // Siempre cargar la página 1 al buscar
        fetchTurnos();
    };

    const handleFilasPorPaginaChange = (e) => {
        const value = parseInt(e.target.value, 10);
        setFilasPorPagina(value);
        setPaginaActual(1);
    };

    return (
        <div className="p-6 space-y-6">
            {/* Header Card */}
            <div className="text-center mb-8">
                <div className="flex items-center justify-center gap-6 flex-wrap mb-4">
                    <img
                        src={logoClinica}
                        alt="Logo Clínica"
                        className="h-[140px] sm:h-[160px] lg:h-[180px] max-w-[280px] sm:max-w-[320px] object-contain bg-white rounded-2xl shadow-tarjeta p-2 dark:bg-slate-800"
                    />
                    <h1 className="text-2xl sm:text-3xl font-semibold text-titulo dark:text-white">
                        Consulta de Turnos
                    </h1>
                </div>
                <div className="w-full h-px bg-gradient-to-r from-transparent via-gray-300 dark:via-slate-600 to-transparent"></div>
            </div>

            {/* Filters Card */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-tarjeta p-4 sm:p-6">
                <h2 className="text-xl font-semibold text-titulo dark:text-slate-200 mb-4">
                    Filtros de Búsqueda
                </h2>
                
                <form onSubmit={handleBuscar}>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                        <div>
                            <label className="block text-sm font-medium text-titulo dark:text-gray-300 mb-2">
                                Número de Afiliación
                            </label>
                            <input
                                type="text"
                                name="numeroafiliacion"
                                value={filtros.numeroafiliacion}
                                onChange={handleChange}
                                placeholder="Ingrese número de afiliación"
                                className="w-full px-3 py-2 border border-borde-campo dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-600 dark:bg-slate-800 dark:text-white transition-colors"
                            />
                        </div>
                        
                        <div>
                            <label className="block text-sm font-medium text-titulo dark:text-gray-300 mb-2">
                                Desde
                            </label>
                            <input
                                type="date"
                                name="fechaDesde"
                                value={filtros.fechaDesde}
                                onChange={handleChange}
                                className="w-full px-3 py-2 border border-borde-campo dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-600 dark:bg-slate-800 dark:text-white transition-colors"
                            />
                        </div>
                        
                        <div>
                            <label className="block text-sm font-medium text-titulo dark:text-gray-300 mb-2">
                                Hasta
                            </label>
                            <input
                                type="date"
                                name="fechaHasta"
                                value={filtros.fechaHasta}
                                onChange={handleChange}
                                min={filtros.fechaDesde || undefined}
                                disabled={!filtros.fechaDesde}
                                className="w-full px-3 py-2 border border-borde-campo dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-600 dark:bg-slate-800 dark:text-white disabled:opacity-50 transition-colors"
                            />
                        </div>
                        
                        <div>
                            <label className="block text-sm font-medium text-titulo dark:text-gray-300 mb-2">
                                Clínica
                            </label>
                            <select
                                name="clinica"
                                value={filtros.clinica}
                                onChange={handleChange}
                                className="w-full px-3 py-2 border border-borde-campo dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-600 dark:bg-slate-800 dark:text-white transition-colors"
                            >
                                <option value="">Todas</option>
                                {clinicas.map(clinica => (
                                    <option key={clinica.id_clinica} value={clinica.descripcion}>
                                        {clinica.descripcion}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-titulo dark:text-gray-300 mb-2">
                                Estado
                            </label>
                            <select
                                name="estado"
                                value={filtros.estado}
                                onChange={handleChange}
                                className="w-full px-3 py-2 border border-borde-campo dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-600 dark:bg-slate-800 dark:text-white transition-colors"
                            >
                                <option value="">Todos</option>
                                {estados.map(est => (
                                    <option key={est.id_estado_turno} value={est.descripcion}>
                                        {est.descripcion}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                        <button
                            type="submit"
                            className={BOTON_PRINCIPAL}
                        >
                            Buscar
                        </button>
                        <button
                            type="button"
                            onClick={() => {
                                setFiltros({ numeroafiliacion: '', fechaDesde: '', fechaHasta: '', clinica: '', estado: '' });
                                setTurnos([]);
                            }}
                            className={BOTON_LIMPIAR}
                        >
                            Limpiar
                        </button>
                    </div>
                </form>
            </div>

            {/* Results Card */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-tarjeta p-4 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                    <h2 className="text-xl font-semibold text-titulo dark:text-slate-200">
                        Resultados
                    </h2>
                    <div className="flex flex-wrap items-center gap-4">
                        {turnos.length > 0 && (
                            <span className="text-sm text-texto dark:text-gray-400">
                                {turnos.length} turno{turnos.length !== 1 ? 's' : ''} encontrado{turnos.length !== 1 ? 's' : ''}
                            </span>
                        )}
                        <div className="flex items-center gap-2">
                            <label className="text-sm text-titulo dark:text-gray-300">Filas por página:</label>
                            <select
                                value={filasPorPagina}
                                onChange={handleFilasPorPaginaChange}
                                className="px-2 py-1 border border-borde-campo dark:border-slate-600 rounded-lg dark:bg-slate-800 dark:text-white"
                            >
                                <option value={3}>3</option>
                                <option value={5}>5</option>
                                <option value={10}>10</option>
                                <option value={15}>15</option>
                            </select>
                        </div>
                    </div>
                </div>

                <div className="bg-white dark:bg-slate-800 shadow-tarjeta overflow-hidden sm:rounded-lg">
                <TablaDesplazable>
                    <table className="min-w-full divide-y divide-borde dark:divide-gray-700">
                        <thead className="bg-fila-alterna dark:bg-slate-700">
                            <tr>
                                <th scope="col" className="whitespace-nowrap px-6 py-3 text-left text-sm font-semibold text-titulo dark:text-gray-300">#</th>
                                <th scope="col" className="whitespace-nowrap px-6 py-3 text-left text-sm font-semibold text-titulo dark:text-gray-300">Código</th>
                                <th scope="col" className="whitespace-nowrap px-6 py-3 text-left text-sm font-semibold text-titulo dark:text-gray-300">Número Afiliación</th>
                                <th scope="col" className="whitespace-nowrap px-6 py-3 text-left text-sm font-semibold text-titulo dark:text-gray-300">Paciente</th>
                                <th scope="col" className="whitespace-nowrap px-6 py-3 text-left text-sm font-semibold text-titulo dark:text-gray-300">Fecha</th>
                                <th scope="col" className="whitespace-nowrap px-6 py-3 text-left text-sm font-semibold text-titulo dark:text-gray-300">Clínica</th>
                                <th scope="col" className="whitespace-nowrap px-6 py-3 text-left text-sm font-semibold text-titulo dark:text-gray-300">Estado</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white dark:bg-slate-800 divide-y divide-borde dark:divide-gray-700">
                            {loading ? (
                                <CargandoFila colSpan={7} texto="Cargando turnos..." />
                            ) : turnos.length === 0 ? (
                                <tr>
                                    <td colSpan="7" className="px-6 py-4 text-center text-sm text-texto dark:text-gray-400">
                                        No se encontraron turnos
                                    </td>
                                </tr>
                            ) : (
                                turnosPaginados.map((turno, idx) => (
                                    <tr key={turno.id_turno || idx} className="hover:bg-fila-alterna dark:hover:bg-slate-700">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-texto dark:text-gray-400">
                                            {(paginaActual - 1) * filasPorPagina + idx + 1}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-blue-600 dark:text-blue-400">
                                            {turno.id_turno_cod}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-texto dark:text-gray-400">
                                            {turno.numeroafiliacion}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-titulo dark:text-gray-200">
                                            {turno.nombrepaciente}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-texto dark:text-gray-400">
                                            {formatearFecha(turno.fecha)}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-titulo dark:text-gray-200">
                                            {turno.nombreclinica}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-titulo dark:text-gray-200">
                                            {turno.estado}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </TablaDesplazable>
                </div>

                {/* Paginación */}
                {totalPaginas > 1 && (
                    <div className={`${PAG_CAPSULA} mt-6`}>
                        <button
                            className={PAG_FLECHA}
                            title="Anterior"
                            disabled={paginaActual === 1}
                            onClick={() => handlePaginaChange(paginaActual - 1)}
                        >
                            <ChevronsLeft size={20} aria-hidden="true" /><span className="sr-only">Anterior</span>
                        </button>
                        {[...Array(totalPaginas)].map((_, i) => (
                            <button
                                key={i}
                                className={paginaActual === i + 1 ? PAG_ACTUAL : PAG_OTRA}
                                aria-current={paginaActual === i + 1 ? 'page' : undefined}
                                onClick={() => handlePaginaChange(i + 1)}
                            >
                                {i + 1}
                            </button>
                        ))}
                        <button
                            className={PAG_FLECHA}
                            title="Siguiente"
                            disabled={paginaActual === totalPaginas}
                            onClick={() => handlePaginaChange(paginaActual + 1)}
                        >
                            <ChevronsRight size={20} aria-hidden="true" /><span className="sr-only">Siguiente</span>
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ConsultaTurnos;