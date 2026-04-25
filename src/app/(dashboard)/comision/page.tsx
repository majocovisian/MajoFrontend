"use client";

import { useEffect, useState } from "react";
import { SupervisorComision } from "./_components/supervisorComision";
import { EmpleadoComision } from "./_components/empleadoComision";

export default function ComisionPage() {
  const [role, setRole] = useState<string | null>(null);

  useEffect(() => {
    const storedRole = localStorage.getItem("userRole");
    setRole(storedRole);
  }, []);

  if (!role) {
    return <div className="p-8 font-inter">Cargando...</div>;
  }

  if (role === "supervisor") {
    return <SupervisorComision />;
  }

  if (role === "empleado" || role === "employee") {
    return <EmpleadoComision />;
  }

  // Admin u otro rol que no tenga vista asignada pero logre entrar
  return (
    <div className="p-8 font-inter text-red-500 font-bold">
      Esta sección es exclusiva para Supervisores y Empleados.
    </div>
  );
}
