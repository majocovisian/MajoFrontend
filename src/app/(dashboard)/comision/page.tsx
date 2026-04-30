"use client";

import { useEffect, useState } from "react";
import { SupervisorComision } from "./_components/supervisorComision";
import { EmpleadoComision } from "./_components/empleadoComision";
import { AdminComision } from "./_components/adminComision";

export default function ComisionPage() {
  const [role, setRole] = useState<string | null>(null);

  useEffect(() => {
    const storedRole = localStorage.getItem("userRole");
    setRole(storedRole);
  }, []);

  if (!role) {
    return <div className="p-8 font-inter">Cargando...</div>;
  }

  if (role === "admin") {
    return <AdminComision />;
  }

  if (role === "supervisor") {
    return <SupervisorComision />;
  }

  if (role === "empleado" || role === "employee") {
    return <EmpleadoComision />;
  }

  return (
    <div className="p-8 font-inter text-red-500 font-bold">
      Esta sección es exclusiva para Administradores, Supervisores y Empleados.
    </div>
  );
}
