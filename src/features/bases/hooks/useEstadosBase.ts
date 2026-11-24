"use client";

import { useEffect, useState } from "react";
import { basesService } from "../services/basesService";
import type { EstadoBase } from "../types/bases.types";

export function useEstadosBase() {
  const [estados, setEstados] = useState<EstadoBase[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let vigente = true;
    basesService
      .getEstados()
      .then((lista) => vigente && setEstados(lista))
      .catch(() => vigente && setError("No se pudieron cargar los estados."));
    return () => {
      vigente = false;
    };
  }, []);

  return { estados, error };
}
