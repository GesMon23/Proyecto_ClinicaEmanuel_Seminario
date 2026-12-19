import logoClinica from "@/assets/logoClinica2.webp"
import Background from "@/assets/backgroundLogin.webp"
import { useAuth } from "@/contexts/auth-context"

const DashboardPage = () => {
    const { user } = useAuth() || {};
    const displayName = (
        user?.nombre_usuario ||
        user?.usuario ||
        (user?.nombres && user?.apellidos ? `${user.nombres} ${user.apellidos}` : null) ||
        user?.name ||
        user?.fullName ||
        "USUARIO"
    );

    return (
        <div
            className="relative min-h-screen flex items-center justify-center"
            style={{
                backgroundImage: `url(${Background})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
            }}
        >
            <div className="absolute inset-0 bg-white/75 dark:bg-slate-900/60" />
            <div className="relative z-0 flex w-full min-w-0 flex-col items-center text-center p-4 sm:p-6">
                <img src={logoClinica} alt="Clínica Renal Emanuel" className="logo-transparente w-[28rem] max-w-full h-auto mb-8 select-none" />
                <h1 className="max-w-full text-2xl sm:text-3xl md:text-5xl font-extrabold uppercase text-green-800 dark:text-green-700 tracking-wide [overflow-wrap:anywhere]">
                    BIENVENIDO {displayName}
                </h1>
            </div>
        </div>
    )
}

export default DashboardPage