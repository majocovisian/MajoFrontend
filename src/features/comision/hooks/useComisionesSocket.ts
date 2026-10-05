"use client";

import { useEffect } from "react";
import { getSocketComisiones } from "@/lib/socket";
import type { Venta } from "@/types/comision.types";

interface PayloadComision {
  action: "INSERT" | "UPDATE" | "DELETE";
  comision: Venta;
}

export function useComisionesSocket(
  onComisionUpdated: (payload: PayloadComision) => void,
) {
  useEffect(() => {
    const socket = getSocketComisiones();
    if (!socket) return;

    const handleCreada = (data: Venta) => {
      onComisionUpdated({ action: "INSERT", comision: data });
    };

    const handleActualizada = (data: Venta) => {
      onComisionUpdated({ action: "UPDATE", comision: data });
    };

    const handleEliminada = (data: Venta) => {
      onComisionUpdated({ action: "DELETE", comision: data });
    };

    socket.on("comision:creada", handleCreada);
    socket.on("comision:actualizada", handleActualizada);
    socket.on("comision:eliminada", handleEliminada);
    return () => {
      socket.off("comision:creada", handleCreada);
      socket.off("comision:actualizada", handleActualizada);
      socket.off("comision:eliminada", handleEliminada);
    };
  }, [onComisionUpdated]);
}
