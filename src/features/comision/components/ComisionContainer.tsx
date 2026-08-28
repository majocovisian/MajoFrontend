"use client";
import * as React from "react";
import { Receipt } from "lucide-react";
import { AdminComisionView } from "./AdminComisionView";
import { SupervisorComisionView } from "./SupervisorComisionView";
import { EmpleadoComisionView } from "./EmpleadoComisionView";
import { useSession } from "@/features/auth/hooks/useSession";
import { useClock } from "@/features/dashboard/hooks/useClock";

type Rol = "ADMIN" | "SUPERVISOR" | "EMPLEADO";

const mapRoleToRol = (role: string | null): Rol => {
  switch (role) {
    case "admin":
      return "ADMIN";
    case "supervisor":
      return "SUPERVISOR";
    case "empleado":
      return "EMPLEADO";
    default:
      return "EMPLEADO";
  }
};

export function ComisionContainer() {
  const { getRole, getUser } = useSession();
  const userRole = getRole() ?? "empleado";
  const rol = mapRoleToRol(userRole);
  const user = getUser();
  const { formattedTime, formattedDate } = useClock();

  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => {
    setMounted(true);
  }, []);

  const renderView = () => {
    switch (rol) {
      case "ADMIN":
        return <AdminComisionView role={userRole} userId={user?.id} />;
      case "SUPERVISOR":
        return <SupervisorComisionView role={userRole} userId={user?.id} />;
      default:
        return <EmpleadoComisionView />;
    }
  };

  const getTitle = () => {
    if (rol === "ADMIN") return "Comisiones y Bonos";
    if (rol === "SUPERVISOR") return "Comisiones";
    return "Mis Comisiones";
  };

  const getSubtitle = () => {
    if (rol === "ADMIN") return "Vista de comisiones y bonos";
    if (rol === "SUPERVISOR") return "Supervisión de comisiones de mi equipo";
    return "Detalle de mis comisiones personales";
  };

  if (!mounted) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50 dark:bg-slate-900">
        <p className="text-gray-400 dark:text-slate-500 font-medium">
          Cargando...
        </p>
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
              <p className="text-[10px] font-black uppercase tracking-[0.22em] text-[#0061bd]">
                Panel principal
              </p>
              <h1 className="mt-1 truncate text-2xl font-black uppercase leading-none text-[#004a99] dark:text-white md:text-3xl">
                {getTitle()}
              </h1>
              <p className="mt-1 text-sm font-medium text-slate-500 dark:text-slate-400">
                {getSubtitle()}
              </p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-2xl font-black leading-none text-[#004a99] dark:text-white tabular-nums md:text-3xl">
              {formattedTime}
            </p>
            <p className="mt-1 text-[11px] font-bold capitalize text-slate-500 dark:text-slate-400">
              {formattedDate}
            </p>
          </div>
        </header>
      </div>

      {renderView()}
    </div>
  );
}
