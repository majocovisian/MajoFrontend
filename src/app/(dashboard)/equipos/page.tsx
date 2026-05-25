"use client";

import { useState } from "react";
import { AdminEquipos } from "@/features/equipos/components/AdminEquipos";
import { SupervisorEquipos } from "@/features/equipos/components/SupervisorEquipos";



export default function EquiposPage() {
  const [role] = useState<string | null>(() =>
    typeof window !== "undefined" ? localStorage.getItem("userRole") : null
  );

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
