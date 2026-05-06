"use client";

import { useEffect, useState } from "react";
// Importaciones corregidas segun tus nombres de archivo reales
import { AdminChat } from "./_components/adminChat"; 
import { EmpleadoChat } from "./_components/empleadoChat"; 
import { SupervisorChat } from "./_components/supervisorChat";

export default function ChatPage() {
  const [role, setRole] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    // Obtenemos el rol del usuario (admin, supervisor o empleado)
    const storedRole = localStorage.getItem("userRole");
    setRole(storedRole);
  }, []);

  if (!mounted || !role) {
    return (
      <div className="flex h-full w-full items-center justify-center font-inter bg-white">
        <div className="text-center">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#6c74eb] border-t-transparent mx-auto"></div>
          <p className="mt-4 text-slate-400 font-black uppercase text-[10px] tracking-widest leading-none">Cargando Chat...</p>
        </div>
      </div>
    );
  }

  // Normalizamos a minúsculas para comparar el rol
  switch (role.toLowerCase()) {
    case "admin":
      return <AdminChat />;
    case "supervisor":
      return <SupervisorChat />;
    case "empleado":
    case "employee":
      return <EmpleadoChat />;
    default:
      return (
        <div className="flex flex-col items-center justify-center h-full p-10 text-center font-inter">
          <div className="bg-red-50 p-6 rounded-[30px] border border-red-100">
             <h2 className="text-2xl font-[1000] text-red-600 uppercase tracking-tighter">Acceso Restringido</h2>
             <p className="text-slate-500 font-bold text-xs mt-2 italic uppercase">
               El rol "{role}" no tiene permisos de chat.
             </p>
          </div>
        </div>
      );
  }
}