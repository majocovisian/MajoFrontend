"use client";

import { AdminEmpleados } from "@/features/empleados/components/AdminEmpleados";
import { useClientRole } from "@/features/layout/hooks/useClientRole";

export default function EmpleadosPage() {
  const role = useClientRole();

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
