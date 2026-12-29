"use client";

import { useEffect, useState } from "react";
import { getSocketVentas, offReconnect } from "@/lib/socket";
import { CATALOGOS_COLOR, type OpcionColor } from "../services/catalogoColorService";

export function useSeguimientos() {
  const [seguimientos, setSeguimientos] = useState<OpcionColor[]>([]);

  useEffect(() => {
    let vigente = true;
    const cargar = () =>
      CATALOGOS_COLOR.seguimientos.api
        .activos()
        .then((lista) => vigente && setSeguimientos(lista))
        .catch(() => undefined);
    void cargar();
    const socket = getSocketVentas(cargar);
    socket?.on("ventas:catalogos", cargar);
    return () => {
      vigente = false;
      socket?.off("ventas:catalogos", cargar);
      offReconnect("ventas", cargar);
    };
  }, []);

  return seguimientos;
}
