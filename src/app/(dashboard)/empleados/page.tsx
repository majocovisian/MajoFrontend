"use client";

import { useEffect, useState } from "react";
import { AdminEmpleados } from "@/features/empleados/components/AdminEmpleados";

export default function EmpleadosPage() {
  const [role, setRole] = useState<string | null>(null);

  useEffect(() => {
    const storedRole = localStorage.getItem("userRole");
    setRole(storedRole);
  }, []);

  if (!role) {
    return <div className="p-8 font-inter">Cargando...</div>;
  }

  if (role === "admin") {
    return <AdminEmpleados />;
  }

  if (role === "supervisor") {
    return (
      <div className="p-8 font-inter text-red-500">
        No tienes permisos para ver esta página.
      </div>
    );
  }

  return (
    <div className="p-8 font-inter text-red-500">
      No tienes permisos para ver esta página.
    </div>
  );
}
