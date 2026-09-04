"use client";

import { useEffect } from "react";
import { getSocketJustificaciones } from "@/lib/socket";

export interface JustificacionNotificationPayload {
  tipo: "subida" | "aprobada" | "rechazada";
  destinatarioId: string;
  justificacion: any;
}

export function useJustificacionesSocket(
  onJustificacionUpdated: () => void,
  onNotification?: (payload: JustificacionNotificationPayload) => void,
) {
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
    const handleNotification = (payload: JustificacionNotificationPayload) => {
      onNotification?.(payload);
    };

    socket.on("justificacion:creada", handleCreada);
    socket.on("justificacion:actualizada", handleActualizada);
    socket.on("justificacion:eliminada", handleEliminada);
    socket.on("justificacion:notificacion", handleNotification);

    return () => {
      socket.off("justificacion:creada", handleCreada);
      socket.off("justificacion:actualizada", handleActualizada);
      socket.off("justificacion:eliminada", handleEliminada);
      socket.off("justificacion:notificacion", handleNotification);
    };
  }, [onJustificacionUpdated]);
}
