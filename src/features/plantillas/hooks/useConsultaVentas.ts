"use client";

import { useCallback, useEffect, useState } from "react";
import { mensajeError } from "@/features/bases/services/basesService";
import { getSocketVentas, offReconnect } from "@/lib/socket";

export function useConsultaVentas<T>(consulta: () => Promise<T>) {
  const [datos, setDatos] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);

  const recargar = useCallback(
    () =>
      consulta()
        .then((respuesta) => {
          setDatos(respuesta);
          setError(null);
        })
        .catch((e) => setError(mensajeError(e, "No se pudo cargar la información."))),
    [consulta],
  );

  useEffect(() => {
    void recargar();
    const socket = getSocketVentas(recargar);
    socket?.on("ventas:tablas", recargar);
    return () => {
      socket?.off("ventas:tablas", recargar);
      offReconnect("ventas", recargar);
    };
  }, [recargar]);

  return { datos, error, recargar };
}
