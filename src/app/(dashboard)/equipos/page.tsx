"use client";

import { useEffect, useState } from "react";
import { AdminEquipos } from "./_components/adminEquipos";
import { SupervisorEquipos } from "./_components/supervisorEquipos";

export default function EquiposPage() {
  const [role, setRole] = useState<string | null>(null);

  useEffect(() => {
    const storedRole = localStorage.getItem("userRole");
    setRole(storedRole);
  }, []);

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
