"use client";

import { useCallback, useEffect, useState } from "react";
import { getSocketVentas, offReconnect } from "@/lib/socket";
import { tablasService, type TablaVentas } from "../services/tablasService";

/** Tablas que puede usar la persona conectada. `null` mientras cargan o si fallan. */
export function useTablasVentas(activo = true) {
  const [tablas, setTablas] = useState<TablaVentas[] | null>(null);
  const [error, setError] = useState(false);

  const recargar = useCallback(
    () =>
      tablasService
        .listar()
        .then((lista) => {
          setTablas(lista);
          setError(false);
        })
        .catch(() => setError(true)),
    [],
  );

  useEffect(() => {
    if (!activo) return;
    void recargar();
    const socket = getSocketVentas(recargar);
    socket?.on("ventas:tablas", recargar);
    return () => {
      socket?.off("ventas:tablas", recargar);
      offReconnect("ventas", recargar);
    };
  }, [activo, recargar]);

  return { tablas, error, recargar };
}

export const puedeUsarBase = (tablas: TablaVentas[]) =>
  tablas.some((t) => t.tipo === "vodafone" && t.accesos.base !== "ninguno");
