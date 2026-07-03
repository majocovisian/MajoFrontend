"use client";

import * as React from "react";
import { LayoutDashboard } from "lucide-react";
import { AdminComisionView } from "./AdminComisionView";
import { SupervisorComisionView } from "./SupervisorComisionView";
import { EmpleadoComisionView } from "./EmpleadoComisionView";
import { useSession } from "@/features/auth/hooks/useSession";

type Rol = "ADMIN" | "SUPERVISOR" | "EMPLEADO";

const mapRoleToRol = (role: string | null): Rol => {
  switch (role) {
    case "admin": return "ADMIN";
    case "supervisor": return "SUPERVISOR";
    case "empleado": return "EMPLEADO";
    default: return "EMPLEADO";
  }
};

export function ComisionContainer() {
  const { getRole, getUser } = useSession();
  const userRole = getRole() ?? "empleado";
  const rol = mapRoleToRol(userRole);
  const user = getUser();

  const renderView = () => {
    switch (rol) {
      case "ADMIN": return <AdminComisionView role={userRole} userId={user?.id} />;
      case "SUPERVISOR": return <SupervisorComisionView role={userRole} userId={user?.id} />;
      default: return <EmpleadoComisionView />;
    }
  };

  const getTitle = () => {
  if (rol === "ADMIN") return "Comisiones y Bonos";
  if (rol === "SUPERVISOR") return "COMISIONES";
  return "MIS COMISIONES";
};

const getSubtitle = () => {
  const userName = user?.nombre || "";
  if (rol === "ADMIN") return `Vista global - ${userName || "Administrador"}`;
  if (rol === "SUPERVISOR") return `Bienvenido, ${userName || "Supervisor"}`;
  return `Bienvenido, ${userName || "Empleado"}`;
};

  return (
    <div className="flex flex-col gap-6 relative z-10 w-full min-h-screen font-inter pb-10 bg-slate-50/50">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center p-6 border-b border-gray-100">
        <div className="flex items-center gap-4 text-left">
          <div className="bg-blue-50 p-2 rounded-xl border border-blue-100">
            <LayoutDashboard className="text-[#0061bd] w-7 h-7" />
          </div>
          <div>
            <h1 className="text-3xl font-black text-[#0061bd] tracking-tight uppercase flex items-center gap-2">
              {getTitle()}
            </h1>
            <p className="text-gray-500 font-medium mt-1 text-sm">{getSubtitle()}</p>
          </div>
        </div>
        <div className="mt-4 md:mt-0 text-right">
          <h2 className="text-3xl font-black text-[#0061bd]">
            {new Date().toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit', hour12: true })}
          </h2>
          <p className="text-sm text-gray-500 font-bold mt-1">
            {new Date().toLocaleDateString('es-PE', { day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
        </div>
      </div>
      {renderView()}
    </div>
  );
}