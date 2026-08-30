import { useEffect, useState } from "react";
import { empleadosService } from "../services/empleadosService";
import type { CatalogosResponse } from "@/types/empleado.types";

export function useCatalogos() {
  const [catalogos, setCatalogos] = useState<CatalogosResponse | null>(null);
  useEffect(() => {
    empleadosService
      .getCatalogos()
      .then(setCatalogos)
      .catch(() => setCatalogos(null));
  }, []);
  return catalogos;
}
