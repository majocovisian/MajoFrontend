import { useEffect, useState } from "react";
import { api } from "@/lib/axios";

export const formatPiso = (piso?: string | null): string => {
  if (!piso) return "";
  if (/^\d+$/.test(piso)) return piso === "0" ? "Planta Baja" : `Piso ${piso}`;
  return piso;
};

export function usePlantas() {
  const [plantas, setPlantas] = useState<string[]>([]);

  useEffect(() => {
    let cancelado = false;
    api
      .get("/catalogos/planta")
      .then((res: any) => {
        const body = res?.data ?? res;
        if (cancelado || !Array.isArray(body)) return;
        setPlantas(
          body.filter((p: any) => p.activo !== false).map((p: any) => p.nombre),
        );
      })
      .catch(() => {});
    return () => {
      cancelado = true;
    };
  }, []);

  return plantas;
}
