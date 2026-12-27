"use client";

import { useEffect, useRef } from "react";
import { getSocketVentas, offReconnect } from "@/lib/socket";

export function useCambiosVentas(alCambiar: () => void) {
  const accion = useRef(alCambiar);

  useEffect(() => {
    accion.current = alCambiar;
  }, [alCambiar]);

  useEffect(() => {
    let temporizador: ReturnType<typeof setTimeout> | undefined;
    const avisar = () => {
      clearTimeout(temporizador);
      temporizador = setTimeout(() => accion.current(), 600);
    };
    const socket = getSocketVentas(avisar);
    if (!socket) return;
    socket.on("ventas:cambio", avisar);
    return () => {
      clearTimeout(temporizador);
      socket.off("ventas:cambio", avisar);
      offReconnect("ventas", avisar);
    };
  }, []);
}
