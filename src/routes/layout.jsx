import { Sidebar } from "@/layouts/sidebar"
import { cn } from "@/utils/cn"
import { Header } from "@/layouts/header"
import { Outlet } from "react-router-dom"
import { useMediaQuery } from "@uidotdev/usehooks"
import { useState, useRef, useEffect, Suspense } from "react";
import { useClickOutside } from "@/hooks/use-click-outside";
import BarraActividad from "@/components/BarraActividad";
import Cargando from "@/components/Cargando";

const Layout = () => {
  // El menú lateral fijo (que empuja el contenido) es solo para pantallas anchas. Por debajo de 1024 px (celular
  // vertical u horizontal, tablet) se abre encima del contenido y se cierra al tocar fuera: abierto ocuparía 280 px
  // y dejaría la cabecera y las tablas cortadas.
  const isDesktopDevice = useMediaQuery("(min-width: 1024px)");
  const [collapsed, setCollapsed] = useState(!isDesktopDevice);
  const sidebarRef = useRef(null);

  useEffect(() =>{
    setCollapsed(!isDesktopDevice);
  }, [isDesktopDevice]);

  useClickOutside([sidebarRef], () =>{
    if(!isDesktopDevice && !collapsed){
        setCollapsed(true);
    }
  })

  return (
    <div className="min-h-screen bg-fondo transition-colors dark:bg-slate-950">
        <BarraActividad />
        <div className={cn("pointer-events-none fixed inset-0 -z-10 bg-black opacity-0 transition-opacity",
            !collapsed && "max-lg:pointer-events-auto max-lg:opacity-30 max-lg:z-50",
        )}/>
        <Sidebar ref={sidebarRef} collapsed={collapsed}/>
        <div className={cn("min-w-0 transition-[margin] duration-300 ease-in-out motion-reduce:transition-none", collapsed ? "lg:ml-[80px]" : "lg:ml-[280px]")}>
            <Header collapsed={collapsed}
            setCollapsed={setCollapsed}/>
            <div className="overflow-x-hidden p-3 sm:p-4 md:p-8">
                {/* Cada módulo se descarga al abrirlo: mientras tanto, la animación de carga */}
                <Suspense fallback={<Cargando variante="pantalla" texto="Cargando módulo..." />}>
                    <Outlet />
                </Suspense>
            </div>
        </div>
    </div>
  )
}

export default Layout