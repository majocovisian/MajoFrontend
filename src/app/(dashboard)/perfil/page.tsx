"use client"
import * as React from "react"
import { useEffect, useState } from "react"
import { UserPerfil } from "./_components/userPerfil"

export default function PerfilEjecutivoPage() {
  const [role, setRole] = useState<string | null>(null);

  useEffect(() => {
    const storedRole = localStorage.getItem("userRole");
    setRole(storedRole);
  }, []);

  if (!role) {
    return <div className="p-8 font-inter">Cargando...</div>;
  }

  return <UserPerfil role={role} />
}