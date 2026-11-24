"use client";

import { useLayoutSession } from "@/features/layout/hooks/useLayoutSession";
import { esCargoAsesor } from "@/lib/route-access";
import { VentasAdmin } from "./VentasAdmin";
import { VentasAsesor } from "./VentasAsesor";

export function VentasContainer() {
  const { role, user } = useLayoutSession();
  const esAsesor = role === "empleado" && esCargoAsesor(user?.cargo);

  if (role !== "admin" && role !== "supervisor" && !esAsesor) return null;

  return (
    <div className="w-full h-full space-y-6 bg-transparent p-6">
      {role === "admin" ? (
        <VentasAdmin />
      ) : role === "supervisor" ? (
        <VentasAdmin supervisor={{ nombre: user.name }} />
      ) : (
        <VentasAsesor nombre={user.name} />
      )}
    </div>
  );
}
