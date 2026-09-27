"use client";

import { AdminEmpleados } from "@/features/empleados/components/AdminEmpleados";
import { useClientRole } from "@/features/layout/hooks/useClientRole";

export default function EmpleadosPage() {
  const role = useClientRole();

  return (
    <div className="relative w-full h-full min-h-screen bg-slate-50 dark:bg-background">
      {!role ? (
        <div className="p-8 font-inter text-slate-500 dark:text-slate-400">
          Cargando...
        </div>
      ) : role === "admin" ? (
        <AdminEmpleados />
      ) : (
        <div className="p-8 font-inter text-red-500">
          No tienes permisos para ver esta página.
        </div>
      )}
    </div>
  );
}
