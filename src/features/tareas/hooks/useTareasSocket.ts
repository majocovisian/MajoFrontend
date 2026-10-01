"use client";

import { useEffect, useRef } from "react";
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
  // Refs: los handlers cambian entre renders pero el socket no debe reconectarse.
  const onUpdatedRef = useRef(onTareaUpdated);
  const onNotificacionRef = useRef(onNotificacion);
  useEffect(() => {
    onUpdatedRef.current = onTareaUpdated;
    onNotificacionRef.current = onNotificacion;
  });

  useEffect(() => {
    // El gateway del backend vive en el namespace /tareas
    const socketInstance: Socket = io(
      `${SOCKET_URL.replace(/\/+$/, "")}/tareas`,
      {
        transports: ["websocket", "polling"],
        autoConnect: true,
        reconnection: true,
        reconnectionAttempts: Infinity,
        reconnectionDelayMax: 30_000,
        // función: cada reconexión envía el token vigente
        auth: (cb) => cb({ token: getToken() }),
      },
    );

    socketInstance.on("connect_error", (error) => {
      console.error("[socket:tareas] error de conexión:", error.message);
    });

    const handleMessage = (data: PayloadSocket) => {
      onUpdatedRef.current(data);
    };
    const handleNotification = (data: PayloadNotificacion) => {
      onNotificacionRef.current?.(data);
    };

    socketInstance.on("tarea_actualizada", handleMessage);
    socketInstance.on("tarea_notificacion", handleNotification);

    return () => {
      socketInstance.off("tarea_actualizada", handleMessage);
      socketInstance.off("tarea_notificacion", handleNotification);
      socketInstance.disconnect();
    };
  }, []);
}