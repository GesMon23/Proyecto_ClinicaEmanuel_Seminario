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
  const isDesktopDevice = useMediaQuery("(min-width: 768px)");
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
            !collapsed && "max-md:pointer-events-auto max-md:opacity-30 max-md:z-50",
        )}/>
        <Sidebar ref={sidebarRef} collapsed={collapsed}/>
        <div className={cn("transition-[margin] duration-300 ease-in-out motion-reduce:transition-none", collapsed ? "md:ml-[80px]" : "md:ml-[280px]")}>
            <Header collapsed={collapsed}
            setCollapsed={setCollapsed}/>
            <div className="h [calc(100vh-75px)] overflow-y-auto overflow-x-hidden p-4 md:p-8">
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