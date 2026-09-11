"use client";

import { useEffect, useRef } from "react";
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
  const cbRef = useRef(onJustificacionUpdated);
  cbRef.current = onJustificacionUpdated;

  const notifRef = useRef(onNotification);
  notifRef.current = onNotification;

  useEffect(() => {
    const socket = getSocketJustificaciones();
    if (!socket) return;

    const handleCreada = () => cbRef.current();
    const handleActualizada = () => cbRef.current();
    const handleEliminada = () => cbRef.current();
    const handleNotification = (payload: JustificacionNotificationPayload) =>
      notifRef.current?.(payload);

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
  }, []);
}
