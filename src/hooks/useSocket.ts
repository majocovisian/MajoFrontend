"use client";

import { useEffect, useState } from "react";
import { initSocket, disconnectSocket } from "@/lib/socket";
import type { Socket } from "socket.io-client";

// Hook que conecta Socket.IO al montar y desconecta al desmontar.
export function useSocket(): Socket | null {
  const [socket, setSocket] = useState<Socket | null>(null);

  useEffect(() => {
    // Flag para evitar setState después de desmontar
    let activo = true;

    const s = initSocket();
    s.connect();

    // Esperamos a que el socket se conecte antes de actualizar el estado
    s.on("connect", () => {
      if (activo) setSocket(s);
    });

    // Si falla la conexión, limpiamos
    s.on("connect_error", (err) => {
      console.warn("Socket.IO error de conexión:", err.message);
    });

    return () => {
      activo = false;
      disconnectSocket();
      setSocket(null);
    };
  }, []);

  return socket;
}
