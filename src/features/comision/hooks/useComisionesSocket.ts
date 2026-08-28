"use client";

import { useEffect } from "react";
import { getSocketComisiones } from "@/lib/socket"; // 👈 Usamos el socket centralizado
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

    // Unificamos los 3 eventos del backend en un solo formato
    const handleCreada = (data: Venta) => {
      onComisionUpdated({ action: "INSERT", comision: data });
    };

    const handleActualizada = (data: Venta) => {
      onComisionUpdated({ action: "UPDATE", comision: data });
    };

    const handleEliminada = (data: Venta) => {
      onComisionUpdated({ action: "DELETE", comision: data });
    };

    // Nos suscribimos a los eventos
    socket.on("comision:creada", handleCreada);
    socket.on("comision:actualizada", handleActualizada);
    socket.on("comision:eliminada", handleEliminada);

    // Limpieza al desmontar
    return () => {
      socket.off("comision:creada", handleCreada);
      socket.off("comision:actualizada", handleActualizada);
      socket.off("comision:eliminada", handleEliminada);
    };
  }, [onComisionUpdated]);
}
