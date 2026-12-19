import { useTheme } from "@/hooks/use-theme";
import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/auth-context";
import { ArrowRight, Menu, Moon, Search, Sun, User as UserIcon, Settings, SquareArrowOutUpRight, CircleHelp } from "lucide-react";
import api from "@/config/api";
import { navbarLinks } from "@/constants";
import { tieneAlguno } from "@/constants/permisos";
import { BOTON_PRINCIPAL } from "@/constants/botones";
import PropTypes from "prop-types";
import logoClinica from "@/assets/logo64.webp";

import { CAMPO, ETIQUETA } from "@/constants/formularios";
export const Header = ({ collapsed, setCollapsed }) => {
    const { theme, setTheme } = useTheme();
    const { user, logout } = useAuth() || {};
    const navigate = useNavigate();
    const [openSettings, setOpenSettings] = useState(false);
    const [showPwdModal, setShowPwdModal] = useState(false);
    const [currentPwd, setCurrentPwd] = useState("");
    const [newPwd, setNewPwd] = useState("");
    const [newPwd2, setNewPwd2] = useState("");
    const [changeLoading, setChangeLoading] = useState(false);
    const [changeError, setChangeError] = useState("");
    const [changeMsg, setChangeMsg] = useState("");

    // Buscador
    const [query, setQuery] = useState("");
    const [results, setResults] = useState([]);
    const [openSearch, setOpenSearch] = useState(false);
    const canSee = (link) => tieneAlguno(user, link.permisos);

    // Título de la cabecera: el nombre de la opción del menú que está abierta
    const { pathname } = useLocation();
    const tituloSeccion = navbarLinks
        .flatMap((g) => g.links)
        .find((l) => pathname.startsWith(`/layout${l.path.startsWith('/') ? l.path : `/${l.path}`}`))?.label || "";

    const onSearchChange = (e) => {
        const term = (e.target.value || "").trimStart();
        setQuery(term);
        if (!term) {
            setResults([]);
            setOpenSearch(false);
            return;
        }
        const lower = term.toLowerCase();
        const hits = [];
        for (const group of navbarLinks) {
            for (const link of group.links) {
                if (link.path === "/cerrarsesion") continue;
                if (!canSee(link)) continue;
                if (link.label.toLowerCase().includes(lower) || (group.title || "").toLowerCase().includes(lower)) {
                    hits.push({
                        label: link.label,
                        path: link.path,
                        group: group.title,
                        icon: link.icon,
                    });
                }
            }
        }
        setResults(hits.slice(0, 8));
        setOpenSearch(hits.length > 0);
    };

    const goTo = (path) => {
        if (!path) return;
        navigate(`/layout${path.startsWith('/') ? path : `/${path}`}`);
        setOpenSearch(false);
        setQuery("");
    };

    // Línea principal: usuario (en mayúsculas)
    const username = (() => {
        if (!user) return "";
        return (
            user.nombre_usuario ||
            user.usuario ||
            user.username ||
            "Usuario"
        );
    })();

    // Línea secundaria: nombre del empleado (letras pequeñas)
    const employeeName = (() => {
        if (!user) return "";
        const pn = user.primer_nombre || user.primerNombre || "";
        const pa = user.primer_apellido || user.primerApellido || "";
        const nombreComp = `${pn} ${pa}`.trim();
        return (
            user.nombre_completo ||
            user.nombreCompleto ||
            user.nombre ||
            nombreComp ||
            ""
        );
    })();

    return (
        <header className="sticky top-0 z-10 flex h-[75px] items-center justify-between gap-x-2 border-b border-transparent bg-green-600 px-3 transition-colors sm:gap-x-3 sm:px-4 md:px-8 dark:border-slate-800 dark:bg-slate-900">
            {/* El grupo izquierdo se encoge (el buscador primero) para no meterse debajo del bloque del usuario */}
            <div className="flex min-w-0 flex-1 items-center gap-x-2 sm:gap-x-3">
                {/* Por debajo de 1024 px el menú se oculta completo: el ícono de la clínica queda siempre a la vista aquí */}
                <span className="flex size-10 flex-shrink-0 items-center justify-center rounded-md bg-[#262626] lg:hidden dark:bg-slate-950 dark:ring-1 dark:ring-slate-700">
                    <img width="28" height="28" src={logoClinica} alt="Clínica Emanuel" className="h-7 w-7 object-contain" />
                </span>
                <button
                    className="btn-ghost size-10"
                    onClick={() => setCollapsed(!collapsed)}
                >
                    {collapsed ? <ArrowRight size={22} /> : <Menu size={22} />}
                </button>
                {tituloSeccion && (
                    <span className="hidden whitespace-nowrap text-2xl font-medium text-white lg:block xl:text-[28px]">{tituloSeccion}</span>
                )}
                <div className="input relative ml-2">
                    <Search
                        size={20}
                        className="text-white/80 dark:text-slate-400"
                    />
                    <input
                        type="text"
                        name="search"
                        id="search"
                        placeholder="Buscar opciones..."
                        className="w-full min-w-0 appearance-none border-0 bg-transparent text-white shadow-none outline-0 placeholder:text-white/70 focus:outline-none focus:ring-0 dark:bg-transparent dark:text-slate-100 dark:placeholder:text-slate-400"
                        value={query}
                        onChange={onSearchChange}
                        onFocus={() => { if (results.length) setOpenSearch(true); }}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' && results.length > 0) {
                                e.preventDefault();
                                goTo(results[0].path);
                            }
                        }}
                    />
                    {openSearch && (
                        <div className="absolute left-0 right-0 top-full mt-2 z-50 overflow-hidden rounded-lg border border-borde bg-white text-sm shadow-flotante dark:border-slate-700 dark:bg-slate-900">
                            {results.map((r) => (
                                <button
                                    key={`${r.group}-${r.label}`}
                                    type="button"
                                    className="flex w-full items-center gap-2 px-3 py-2 text-left text-texto hover:bg-primario-suave hover:text-green-700 dark:text-slate-200 dark:hover:bg-slate-800"
                                    onClick={() => goTo(r.path)}
                                >
                                    {r.icon ? (<r.icon size={16} />) : null}
                                    <span className="flex-1 truncate">{r.label}</span>
                                    <span className="text-xs text-texto-tenue">{r.group}</span>
                                </button>
                            ))}
                            {results.length === 0 && (
                                <div className="px-3 py-2 text-texto-tenue">Sin resultados</div>
                            )}
                        </div>
                    )}
                </div>
                <button
                    type="button"
                    className="btn-ghost size-10"
                    title="Abrir nueva pestaña"
                    onClick={() => {
                        const url = `${window.location.origin}/layout/dashboard`;
                        window.open(url, '_blank', 'noopener');
                    }}
                >
                    <SquareArrowOutUpRight size={18} />
                </button>
                <a
                    href="/ManualUsuario.pdf"
                    download
                    className="btn-ghost size-10"
                    title="Descargar Manual de Usuario"
                >
                    <CircleHelp size={18} />
                </a>
            </div>
            <div className="flex flex-shrink-0 items-center gap-x-2 sm:gap-x-3">
                {/* Bloque Usuario: ícono + nombre en dos líneas */}
                <div className="flex items-center gap-2">
                    <div className="flex items-center justify-center flex-shrink-0 rounded-full bg-white text-green-700 size-10 dark:bg-green-700 dark:text-white">
                        <UserIcon size={18} />
                    </div>
                    {/* El nombre solo cabe junto a los demás controles en pantallas anchas; en las demás queda el ícono */}
                    <div className="hidden max-w-[220px] text-right leading-tight lg:block">
                        <div className="truncate text-white font-semibold dark:text-slate-100" title={username}>
                            {String(username || "").toUpperCase()}
                        </div>
                        {employeeName ? (
                            <div className="truncate text-xs text-white/85 dark:text-slate-400" title={employeeName}>
                                {employeeName}
                            </div>
                        ) : null}
                    </div>
                </div>
                {/* Divisor vertical */}
                <div className="mx-1 hidden h-6 w-px bg-white/30 lg:block dark:bg-slate-700" />
                {/* Botones de opciones */}
                <button
                    className="btn-ghost size-10"
                    onClick={() => setTheme(theme === "light" ? "dark" : "light")}
                >
                    <Sun
                        size={20}
                        className="dark:hidden"
                    />
                    <Moon
                        size={20}
                        className="hidden dark:block"
                    />
                </button>
                <div className="relative">
                    <button
                        className="btn-ghost size-10"
                        onClick={() => setOpenSettings((v) => !v)}
                        aria-haspopup="menu"
                        aria-expanded={openSettings}
                        title="Ajustes"
                    >
                        <Settings size={20} />
                    </button>
                    {openSettings && (
                        <div
                            className="absolute right-0 mt-2 w-44 rounded-lg border border-borde bg-white py-1 text-sm shadow-flotante dark:border-slate-700 dark:bg-slate-900"
                            role="menu"
                        >
                            <button
                                type="button"
                                className="block w-full px-3 py-2 text-left text-texto hover:bg-primario-suave hover:text-green-700 dark:text-slate-200 dark:hover:bg-slate-800"
                                onClick={() => {
                                    setOpenSettings(false);
                                    setChangeError("");
                                    setChangeMsg("");
                                    setCurrentPwd("");
                                    setNewPwd("");
                                    setNewPwd2("");
                                    setShowPwdModal(true);
                                }}
                                role="menuitem"
                            >
                                Cambiar Contraseña
                            </button>
                            <button
                                type="button"
                                className="block w-full px-3 py-2 text-left text-red-600 hover:bg-peligro-suave dark:text-red-400 dark:hover:bg-slate-800"
                                onClick={() => {
                                    setOpenSettings(false);
                                    if (typeof logout === 'function') logout();
                                    navigate('/');
                                }}
                                role="menuitem"
                            >
                                Cerrar Sesión
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* Modal Cambio de Contraseña */}
            {showPwdModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
                    <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-flotante w-full max-w-md p-6">
                        <h3 className="text-xl font-semibold text-titulo dark:text-slate-100 mb-2">Cambiar contraseña</h3>
                        <p className="text-texto dark:text-slate-300 mb-4">Ingresa tu contraseña actual y la nueva contraseña.</p>

                        {changeMsg && (
                            <div className="mb-3 p-3 rounded-lg border border-transparent bg-exito-suave text-exito-oscuro dark:border-green-700 dark:bg-green-900/20 dark:text-green-300">
                                {changeMsg}
                            </div>
                        )}
                        {changeError && (
                            <div className="mb-3 p-3 rounded-lg border border-transparent bg-peligro-suave text-peligro-oscuro dark:border-red-700 dark:bg-red-900/20 dark:text-red-300">
                                {changeError}
                            </div>
                        )}

                        <label className={ETIQUETA}>Contraseña actual</label>
                        <input
                            type="password"
                            value={currentPwd}
                            onChange={(e) => setCurrentPwd(e.target.value)}
                            className={CAMPO}
                        />

                        <label className={`${ETIQUETA} mt-3`}>Nueva contraseña</label>
                        <input
                            type="password"
                            value={newPwd}
                            onChange={(e) => setNewPwd(e.target.value)}
                            className={CAMPO}
                        />
                        <label className={`${ETIQUETA} mt-3`}>Confirmar nueva contraseña</label>
                        <input
                            type="password"
                            value={newPwd2}
                            onChange={(e) => setNewPwd2(e.target.value)}
                            className={CAMPO}
                        />

                        <div className="flex justify-end gap-3 mt-6">
                            <button
                                type="button"
                                disabled={changeLoading}
                                onClick={() => { setShowPwdModal(false); setCurrentPwd(""); setNewPwd(""); setNewPwd2(""); setChangeError(""); setChangeMsg(""); }}
                                className="px-5 py-2.5 rounded-lg border border-borde-campo dark:border-slate-700 font-medium text-texto dark:text-slate-200 hover:bg-fila-alterna dark:hover:bg-slate-800"
                            >
                                Cancelar
                            </button>
                            <button
                                type="button"
                                disabled={changeLoading}
                                onClick={async () => {
                                    try {
                                        setChangeError("");
                                        setChangeMsg("");
                                        if (!currentPwd) {
                                            setChangeError("Debes ingresar tu contraseña actual");
                                            return;
                                        }
                                        if (!newPwd) {
                                            setChangeError("Debes ingresar la nueva contraseña");
                                            return;
                                        }
                                        if (newPwd === currentPwd) {
                                            setChangeError("La nueva contraseña no puede ser igual a la contraseña actual");
                                            return;
                                        }
                                        const complexity = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^\w\s]).{8,}$/;
                                        if (!complexity.test(newPwd)) {
                                            setChangeError("La nueva contraseña debe tener mínimo 8 caracteres, incluir al menos una minúscula, una mayúscula, un número y un caracter especial");
                                            return;
                                        }
                                        if (newPwd !== newPwd2) {
                                            setChangeError("Las contraseñas no coinciden");
                                            return;
                                        }
                                        setChangeLoading(true);
                                        const token = localStorage.getItem('token');
                                        await api.post('/auth/change-password', { actual: currentPwd, nueva: newPwd }, token ? { headers: { Authorization: `Bearer ${token}` } } : undefined);
                                        // Éxito: forzar re-login
                                        if (typeof logout === 'function') logout();
                                        navigate('/');
                                        return;
                                    } catch (e) {
                                        setChangeError(e?.response?.data?.error || e.message || 'No fue posible cambiar la contraseña');
                                    } finally {
                                        setChangeLoading(false);
                                    }
                                }}
                                className={BOTON_PRINCIPAL}
                            >
                                {changeLoading ? 'Guardando...' : 'Guardar'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </header>
    );
};

Header.propTypes = {
    collapsed: PropTypes.bool,
    setCollapsed: PropTypes.func,
};