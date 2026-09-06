"use client";
import * as React from "react";
import { Receipt } from "lucide-react";
import { AdminComisionView } from "./AdminComisionView";
import { SupervisorComisionView } from "./SupervisorComisionView";
import { EmpleadoComisionView } from "./EmpleadoComisionView";
import { useSession } from "@/features/auth/hooks/useSession";

type Rol = "ADMIN" | "SUPERVISOR" | "EMPLEADO";

const mapRoleToRol = (role: string | null): Rol => {
  switch (role) {
    case "admin":
      return "ADMIN";
    case "supervisor":
      return "SUPERVISOR";
    default:
      return "EMPLEADO";
  }
};

/* ✅✅ RELOJ AISLADO: solo este componente tickea cada segundo.
   Antes, useClock() re-renderizaba TODO el módulo (tablas, KPIs, modales) 1 vez/s. */
const RelojComisiones = React.memo(function RelojComisiones() {
  const [now, setNow] = React.useState(() => new Date());

  React.useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const formattedTime = now
    .toLocaleTimeString("es-PE", { hour: "2-digit", minute: "2-digit", hour12: true })
    .replace("a. m.", "AM")
    .replace("p. m.", "PM");
  const formattedDate = now.toLocaleDateString("es-PE", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="text-right">
      <p suppressHydrationWarning className="text-2xl font-black leading-none text-[#004a99] tabular-nums md:text-3xl dark:text-white">
        {formattedTime}
      </p>
      <p suppressHydrationWarning className="mt-1 text-[11px] font-bold capitalize text-slate-500 dark:text-slate-400">
        {formattedDate}
      </p>
    </div>
  );
});

export function ComisionContainer() {
  const { getRole, getUser } = useSession();
  const [mounted, setMounted] = React.useState(false);

  const userRole = getRole() ?? "empleado";
  const rol = mapRoleToRol(userRole);
  const user = getUser();

  React.useEffect(() => {
    setMounted(true);
  }, []);

  // ✅ La vista se crea SOLO cuando cambia el rol/usuario (no en cada render)
  const view = React.useMemo(() => {
    switch (rol) {
      case "ADMIN":
        return <AdminComisionView role={userRole} userId={user?.id} />;
      case "SUPERVISOR":
        return <SupervisorComisionView role={userRole} userId={user?.id} />;
      default:
        return <EmpleadoComisionView />;
    }
  }, [rol, userRole, user?.id]);

  const title =
    rol === "ADMIN"
      ? "Comisiones y Bonos"
      : rol === "SUPERVISOR"
        ? "Comisiones"
        : "Mis Comisiones";
  const subtitle =
    rol === "ADMIN"
      ? "Vista de comisiones y bonos"
      : rol === "SUPERVISOR"
        ? "Supervisión de comisiones de mi equipo"
        : "Detalle de mis comisiones personales";

  if (!mounted) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50 dark:bg-slate-900">
        <p className="text-gray-400 dark:text-slate-500 font-medium">Cargando...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 relative z-10 w-full font-inter pb-10 bg-slate-50 dark:bg-slate-900">
      <div className="px-6 pt-6">
        <header className="flex flex-wrap items-center justify-between gap-4 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 px-5 py-4 text-left shadow-sm">
          <div className="flex min-w-0 items-center gap-4 text-left">
            <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-md bg-[#004a99] text-white shadow-sm md:flex">
              <Receipt size={22} />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-black uppercase tracking-[0.22em] text-[#0061bd] dark:text-blue-300">
                Panel principal
              </p>
              <h1 className="mt-1 truncate text-2xl font-black uppercase leading-none text-[#004a99] dark:text-white md:text-3xl">
                {title}
              </h1>
              <p className="mt-1 text-sm font-medium text-slate-500 dark:text-slate-400">
                {subtitle}
              </p>
            </div>
          </div>
          <RelojComisiones />
        </header>
      </div>
      {view}
    </div>
  );
}