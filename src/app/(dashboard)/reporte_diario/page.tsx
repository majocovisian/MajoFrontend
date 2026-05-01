"use client";

import { useEffect, useState } from "react";
import { AdminReporte } from "@/app/(dashboard)/reporte_diario/_components/adminAsistencia";
import { SupervisorReporte } from "@/app/(dashboard)/reporte_diario/_components/supervisorAsistencia";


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
    return <AdminReporte />;
  } else if (role === "supervisor") {
    return <SupervisorReporte />;
  }

  return (
    <div className="p-8 font-inter text-red-500">
      No tienes permisos para ver esta página.
    </div>
  );
}
