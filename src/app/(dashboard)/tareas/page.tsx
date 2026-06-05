"use client";

<<<<<<< HEAD
import { useEffect, useState } from "react";
import { AdminTareas } from "@/app/(dashboard)/tareas/_components/adminTareas";
import { SupervisorTareas } from "@/app/(dashboard)/tareas/_components/supervisorTareas";
import { EmpleadoTareas } from "@/app/(dashboard)/tareas/_components/empleadoTareas";


export default function ReportePage() {
  const [role, setRole] = useState<string | null>(null);

  useEffect(() => {
    // Obtenemos el rol almacenado en localStorage
    const storedRole = localStorage.getItem("userRole");
    setRole(storedRole);
  }, []);

  if (!role) {
    return <div className="p-8 font-inter">Cargando...</div>;
  }

  if (role === "admin") {
    return <AdminTareas />;
  } else if (role === "supervisor") {
    return <SupervisorTareas />;
  } else {
    return <EmpleadoTareas />;
  }

  return (
    <div className="p-8 font-inter text-red-500">
      No tienes permisos para ver esta página.
    </div>
  );
}
=======
import { TareasContainer } from "@/features/tareas/components/TareasContainer";

export default function TareasPage() {
  return (
    <div className="relative w-full h-full min-h-screen bg-slate-50">
      <TareasContainer />
    </div>
  );
}
>>>>>>> origin/feature/Luis
