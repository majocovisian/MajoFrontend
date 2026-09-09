"use client";

import { useEffect } from "react";
import { io, Socket } from "socket.io-client";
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

const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL || "https://api.majocovisian.es";
let socket: Socket | null = null;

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
  useEffect(() => {
    if (!socket) {
      socket = io(SOCKET_URL, {
        transports: ["websocket", "polling"],
        autoConnect: true,
        reconnection: true,
        auth: { token: getToken() },
        query: { token: getToken() },
      });
      socket.on("connect_error", (error) => {
        console.error("[socket:tareas] error de conexión:", error.message);
      });
    }

    const handleMessage = (data: PayloadSocket) => {
      onTareaUpdated(data);
    };
    const handleNotification = (data: PayloadNotificacion) => {
      onNotificacion?.(data);
    };

    socket.on("tarea_actualizada", handleMessage);
    socket.on("tarea_notificacion", handleNotification);

    return () => {
      if (socket) {
        socket.off("tarea_actualizada", handleMessage);
        socket.off("tarea_notificacion", handleNotification);
      }
    };
  }, [onTareaUpdated]);
}