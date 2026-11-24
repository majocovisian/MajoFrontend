"use client";

import { useEffect, useState } from "react";
import { empleadosService } from "@/features/empleados/services/empleadosService";
import { esCargoAsesor } from "@/lib/route-access";
import type { AsesorBase } from "../types/bases.types";

export function useAsesoresBase(activo: boolean) {
  const [asesores, setAsesores] = useState<AsesorBase[]>([]);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!activo) return;
    let vigente = true;
    setCargando(true);
    setError(null);

    empleadosService
      .getAll()
      .then((empleados) => {
        if (!vigente) return;
        setAsesores(
          empleados
            .filter((e) => e.status === "Activo" && esCargoAsesor(e.role))
            .map((e) => ({ id: e.id, nombre: e.name, cargo: e.role }))
            .sort((a, b) => a.nombre.localeCompare(b.nombre, "es")),
        );
      })
      .catch(() => vigente && setError("No se pudo cargar la lista de asesores."))
      .finally(() => vigente && setCargando(false));

    return () => {
      vigente = false;
    };
  }, [activo]);

  return { asesores, cargando, error };
}
