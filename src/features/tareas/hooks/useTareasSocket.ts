"use client";

import { useEffect } from "react";
import { io, Socket } from "socket.io-client";
import type { Tarea } from "@/types/tarea.types";

interface PayloadSocket {
  action: "INSERT" | "UPDATE" | "DELETE";
  tarea: Tarea;
}

const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL || "http://localhost:4000";
let socket: Socket | null = null;

export function useTareasSocket(
  onTareaUpdated: (payload: PayloadSocket) => void
) {
  useEffect(() => {
    if (!socket) {
      socket = io(SOCKET_URL, {
        transports: ["websocket"],
        autoConnect: true,
      });
    }

    const handleMessage = (data: PayloadSocket) => {
      onTareaUpdated(data);
    };

    socket.on("tarea_actualizada", handleMessage);

    return () => {
      if (socket) {
        socket.off("tarea_actualizada", handleMessage);
      }
    };
  }, [onTareaUpdated]);
}