"use client";

import { useEffect, useState } from "react";
// Importamos los componentes específicos desde la carpeta local _components
import { AdminNoticias } from "./_components/admin-noticias";
import { SupervisorNoticias } from "./_components/supervisor-noticias";
import { EmpleadoNoticias } from "./_components/empleado-noticias";

export default function NoticiasPage() {
  const [role, setRole] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // Marcamos el componente como montado para evitar errores de hidratación
    setMounted(true);
    // Obtenemos el rol desde el localStorage (igual que en tu Sidebar)
    const storedRole = localStorage.getItem("userRole");
    setRole(storedRole);
  }, []);

  // Mientras se verifica el rol, mostramos un estado de carga o null
  if (!mounted || !role) {
    return (
      <div className="flex h-[60vh] items-center justify-center font-inter">
        <div className="text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#0070f3] border-t-transparent mx-auto"></div>
          <p className="mt-4 text-slate-500 font-bold uppercase tracking-tighter">Cargando noticias...</p>
        </div>
      </div>
    );
  }

  // Lógica de enrutado por componentes (Estrategia de Orquestador)
  switch (role) {
    case "admin":
      return <AdminNoticias />;
    
    case "supervisor":
      return <SupervisorNoticias />;
    
    case "empleado":
    case "employee":
      return <EmpleadoNoticias />;
    
    default:
      return (
        <div className="p-10 text-center font-inter">
          <h2 className="text-2xl font-black text-red-600 uppercase">Acceso Restringido</h2>
          <p className="text-slate-500 mt-2">
            No tienes los permisos necesarios para ver esta sección o tu sesión ha expirado.
          </p>
        </div>
      );
  }
}