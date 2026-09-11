"use client";

import { useEffect } from "react";
import { io, Socket } from "socket.io-client";
import { SOCKET_URL } from "@/lib/config"; // ✅ NUEVO: Importamos la URL centralizada
import type { Tarea } from "@/types/tarea.types";

interface PayloadSocket {
  action: "INSERT" | "UPDATE" | "DELETE";
  tarea: Tarea;
}

export interface PayloadNotificacion {
  tipo: "asignada" | "iniciada" | "entregada" | "aprobada" | "rechazada";
  destinatarioId: string;
  tarea: Tarea;
}

// ✅ ELIMINADA la definición manual hardcodeada de SOCKET_URL

function getToken() {
  if (typeof window === "undefined") return null;
  try {
    return JSON.parse(localStorage.getItem("authUser") || "null")?.token ||
      localStorage.getItem("token") ||
      localStorage.getItem("access_token") ||
      null;
  } catch {
    return null;
  }
}

export function useTareasSocket(
  onTareaUpdated: (payload: PayloadSocket) => void,
  onNotificacion?: (payload: PayloadNotificacion) => void,
) {
  let socketInstance: Socket | null = null;

  useEffect(() => {
    // ✅ Usamos SOCKET_URL importado
    socketInstance = io(SOCKET_URL, {
      transports: ["websocket", "polling"],
      autoConnect: true,
      reconnection: true,
      auth: { token: getToken() },
      query: { token: getToken() },
    });

    socketInstance.on("connect_error", (error) => {
      console.error("[socket:tareas] error de conexión:", error.message);
    });

    const handleMessage = (data: PayloadSocket) => {
      onTareaUpdated(data);
    };
    const handleNotification = (data: PayloadNotificacion) => {
      onNotificacion?.(data);
    };

    socketInstance.on("tarea_actualizada", handleMessage);
    socketInstance.on("tarea_notificacion", handleNotification);

    return () => {
      if (socketInstance) {
        socketInstance.off("tarea_actualizada", handleMessage);
        socketInstance.off("tarea_notificacion", handleNotification);
        socketInstance.disconnect();
      }
    };
  }, [onTareaUpdated, onNotificacion]);
}