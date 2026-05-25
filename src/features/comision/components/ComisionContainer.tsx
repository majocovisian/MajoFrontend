"use client";

import * as React from "react";
import { LayoutDashboard } from "lucide-react";
import { AdminComisionView } from "./AdminComisionView";
import { SupervisorComisionView } from "./SupervisorComisionView";
import { EmpleadoComisionView } from "./EmpleadoComisionView";

// Simulación de rol del usuario
type Rol = "ADMIN" | "SUPERVISOR" | "EMPLEADO";

export function ComisionContainer() {
  const [rol, setRol] = React.useState<Rol>("SUPERVISOR");

  const renderView = () => {
    switch (rol) {
      case "ADMIN": return <AdminComisionView />;
      case "SUPERVISOR": return <SupervisorComisionView />;
      case "EMPLEADO": return <EmpleadoComisionView />;
      default: return <EmpleadoComisionView />;
    }
  };

  const getTitle = () => {
    if (rol === "ADMIN") return "Comisiones y Bonos";
    if (rol === "SUPERVISOR") return "COMISIONES";
    return "MIS COMISIONES";
  };

  const getSubtitle = () => {
    if (rol === "ADMIN") return "Vista global de administrador";
    return "Bienvenido, Keneth David";
  };

  return (
    <div className="flex flex-col gap-6 relative z-10 w-full min-h-screen font-inter pb-10">
      {/* Selector de rol para propósitos de demostración/vía desarrollo */}
      <div className="fixed bottom-4 right-4 z-50 flex gap-2">
        {(["ADMIN", "SUPERVISOR", "EMPLEADO"] as Rol[]).map((r) => (
          <button
            key={r}
            onClick={() => setRol(r)}
            className={`px-3 py-1 text-[10px] font-bold rounded-full border shadow-lg transition-all ${
              rol === r ? "bg-[#0061bd] text-white border-[#0061bd]" : "bg-white text-gray-600 border-gray-200"
            }`}
          >
            {r}
          </button>
        ))}
      </div>

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center p-6 border-b border-white/20">
        <div className="flex items-center gap-4 text-left">
          <div className="bg-white/10 p-2 rounded-xl backdrop-blur-sm border border-white/20">
             <LayoutDashboard className="text-[#0061bd] w-7 h-7" />
          </div>
          <div>
            <h1 className="text-3xl font-black text-[#0061bd] tracking-tight uppercase flex items-center gap-2">
              {getTitle()}
            </h1>
            <p className="text-white font-medium mt-1">{getSubtitle()}</p>
          </div>
        </div>
        <div className="mt-4 md:mt-0 text-right">
          <h2 className="text-3xl font-black text-[#0061bd]">
            {new Date().toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit', hour12: true })}
          </h2>
          <p className="text-sm text-gray-800 dark:text-gray-300 font-medium font-bold">
            {new Date().toLocaleDateString('es-PE', { day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
        </div>
      </div>

      {renderView()}
    </div>
  );
}
