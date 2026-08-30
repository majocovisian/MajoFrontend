"use client";

import { useEffect } from "react";
import { getSocketJustificaciones } from "@/lib/socket";

export function useJustificacionesSocket(onJustificacionUpdated: () => void) {
  useEffect(() => {
    const socket = getSocketJustificaciones();
    if (!socket) return;

    const handleCreada = () => {
      onJustificacionUpdated();
    };

    const handleActualizada = () => {
      onJustificacionUpdated();
    };

    const handleEliminada = () => {
      onJustificacionUpdated();
    };

    socket.on("justificacion:creada", handleCreada);
    socket.on("justificacion:actualizada", handleActualizada);
    socket.on("justificacion:eliminada", handleEliminada);

    return () => {
      socket.off("justificacion:creada", handleCreada);
      socket.off("justificacion:actualizada", handleActualizada);
      socket.off("justificacion:eliminada", handleEliminada);
    };
  }, [onJustificacionUpdated]);
}
