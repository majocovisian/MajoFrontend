"use client";

import * as React from "react";
import { LayoutDashboard } from "lucide-react";
import { AdminComisionView } from "./AdminComisionView";
import { SupervisorComisionView } from "./SupervisorComisionView";
import { EmpleadoComisionView } from "./EmpleadoComisionView";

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
    /* Forzamos el fondo de este contenedor a un gris ultraclaro (bg-slate-50/50) ideal para hacer resaltar las cards blancas */
    <div className="flex flex-col gap-6 relative z-10 w-full min-h-screen font-inter pb-10 bg-slate-50/50">
      
      {/* Selector de rol para desarrollo */}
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

      {/* Cambiado el borde a gray-100 para que armonice con el fondo claro */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center p-6 border-b border-gray-100">
        <div className="flex items-center gap-4 text-left">
          {/* Ajustado el fondo del contenedor del icono */}
          <div className="bg-blue-50 p-2 rounded-xl border border-blue-100">
             <LayoutDashboard className="text-[#0061bd] w-7 h-7" />
          </div>
          <div>
            <h1 className="text-3xl font-black text-[#0061bd] tracking-tight uppercase flex items-center gap-2">
              {getTitle()}
            </h1>
            {/* CORREGIDO: Cambiado text-white a text-gray-500 para que se lea en fondo claro */}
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