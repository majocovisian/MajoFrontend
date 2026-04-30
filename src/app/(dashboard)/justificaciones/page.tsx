"use client";

import { useEffect, useState } from "react";
import { AdminJustificaciones } from "./_components/adminJustificaciones";

export default function JustificacionesPage() {
  const [role, setRole] = useState<string | null>(null);

  useEffect(() => {
    // Obtenemos el rol almacenado en localStorage
    const storedRole = localStorage.getItem("userRole");
    setRole(storedRole);
  }, []);

  if (!role) {
    return <div className="p-8 font-inter">Cargando...</div>;
  }

  if (role === "admin" || role === "supervisor") {
    return <AdminJustificaciones />;
  }

  return (
    <div className="p-8 font-inter text-red-500">
      No tienes permisos para ver esta página.
    </div>
  );
}
