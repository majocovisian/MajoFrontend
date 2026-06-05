"use client";

import { AdminEquipos } from "@/features/equipos/components/AdminEquipos";
import { SupervisorEquipos } from "@/features/equipos/components/SupervisorEquipos";
import { useClientRole } from "@/features/layout/hooks/useClientRole";


export default function EquiposPage() {
  const role = useClientRole();

  if (!role) {
    return <div className="p-8 font-inter">Cargando...</div>;
  }

  if (role === "admin") {
    return <AdminEquipos />;
  }

  if (role === "supervisor") {
    return <SupervisorEquipos />;
  }

  return (
    <div className="p-8 font-inter text-red-500">
      No tienes permisos para ver esta página.
    </div>
  );
}
