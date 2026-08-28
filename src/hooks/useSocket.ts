"use client";

import { useEffect, useState } from "react";
import { getSocketComisiones, disconnectSockets } from "@/lib/socket";
import type { Socket } from "socket.io-client";

export function useSocket(): Socket | null {
  const [socket, setSocket] = useState<Socket | null>(null);

  useEffect(() => {
    let activo = true;

    const s = getSocketComisiones();
    if (!s) return;

    s.on("connect", () => {
      console.log("[socket] conectado", s.id);
      if (activo) setSocket(s);
    });

    s.on("disconnect", (reason) => {
      console.log("[socket] desconectado:", reason);
    });

    s.on("connect_error", (err) => {
      console.warn("[socket] error de conexión:", err.message);
    });

    return () => {
      activo = false;
      s.off("connect");
      s.off("connect_error");
    };
  }, []);

  return socket;
}
