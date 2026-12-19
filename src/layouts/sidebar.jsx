import { forwardRef } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { navbarLinks } from "@/constants";
import { tieneAlguno } from "@/constants/permisos";
import logoLight from "@/assets/logoClinicaMin.webp"
import logoDark from "@/assets/logo64.webp"
import { cn } from "@/utils/cn";
import PropTypes from "prop-types";
import { useAuth } from "@/contexts/auth-context";



export const Sidebar = forwardRef (({collapsed}, ref) => {
    const navigate = useNavigate();
    const { logout, user } = useAuth() || {};
    const canSee = (link) => tieneAlguno(user, link.permisos);
    return (<aside 
                ref={ref} 
                className={
                    cn("fixed z-[100] flex h-full w-[280px] flex-col overflow-x-hidden border-r border-borde bg-white transition-[width,left,background-color] duration-300 ease-in-out motion-reduce:transition-none dark:border-slate-700 dark:bg-slate-900",
                        collapsed ? "lg:w-[80px] lg:items-center" : "lg:w-[280px]", 
                        collapsed ? "max-lg:-left-full" : "max-lg:left-0"
                    )
                }
                >
                <div className={cn("flex h-[75px] w-full flex-shrink-0 items-center gap-x-3 border-b border-transparent bg-[#262626] px-5 dark:border-slate-800 dark:bg-slate-950", collapsed && "lg:justify-center lg:px-0")}>
                    <img width="32" height="32" src={logoLight} alt="Logo" className="hidden"/>
                    <img width="36" height="36" src={logoDark} alt="Logo" className="block h-9 w-9 max-w-none flex-shrink-0 object-contain"/>
                {!collapsed && <p className="sidebar-aparecer flex-shrink-0 whitespace-nowrap text-lg font-semibold text-white">Clinica Emanuel</p>}
                </div>
                <div className="flex w-full flex-col gap-y-2 overflow-y-auto overflow-x-hidden px-4 py-5 [scrollbar-width:_thin]">
                    {navbarLinks.map((navbarLink) =>(
                        <nav 
                            key={navbarLink.title} 
                            className={cn("sidebar-group", collapsed && "lg:items-center")}
                        >
                            {navbarLink.title === 'Sesión' || navbarLink.title === 'Opciones' ? (
                                <div className={cn("sidebar-divisor my-2 h-px w-full bg-borde dark:bg-slate-700", collapsed && "lg:w-[54px]")} />
                            ) : (
                                <p className={cn("sidebar-group-tittle", collapsed && "lg:w-[54px]")}> 
                                    {navbarLink.title}
                                </p>
                            )}
                            {navbarLink.links.filter(canSee).map((link) =>(
                                link.path === "/cerrarsesion" ? (
                                    <button
                                        key={link.label}
                                        type="button"
                                        onClick={() => {
                                            if (typeof logout === 'function') logout();
                                            navigate('/');
                                        }}
                                        className={cn("sidebar-item", collapsed && "lg:w-[54px] lg:justify-center lg:px-0")}
                                        style={{ textAlign: 'left' }}
                                    >
                                        <link.icon size={22} strokeWidth={1.75} className="flex-shrink-0" />
                                        {!collapsed && <p className="sidebar-aparecer truncate whitespace-nowrap">{link.label}</p>}
                                    </button>
                                ) : (
                                    <NavLink 
                                        key={link.label} 
                                        to={`/layout${link.path.startsWith('/') ? link.path : `/${link.path}`}`} 
                                        className={cn("sidebar-item", collapsed && "lg:w-[54px] lg:justify-center lg:px-0")}>   
                                        <link.icon size={22} strokeWidth={1.75} className="flex-shrink-0"></link.icon> 
                                        {!collapsed && <p className="sidebar-aparecer truncate whitespace-nowrap">{link.label}</p>}
                                    </NavLink>
                                )
                            ))}
                        </nav>
                    ))}
                </div>
            </aside>);
});

Sidebar.displayName = "Sidebar";
Sidebar.propTypes = {
    collapsed: PropTypes.bool, 
}