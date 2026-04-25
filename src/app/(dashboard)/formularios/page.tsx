"use client";

import { useEffect, useState } from "react";
import { AdminFormularios } from "./_components/adminFormularios";

export default function FormulariosPage() {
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
    return <AdminFormularios />;
  }

  if (role === "supervisor") {
    return <div className="p-8 font-inter">Vista de supervisor de formularios</div>;
  }

  return (
    <div className="p-8 font-inter text-red-500">
      No tienes permisos para ver esta página.
    </div>
  );
}
