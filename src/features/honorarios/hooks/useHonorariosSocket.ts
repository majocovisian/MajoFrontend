"use client";

import { useEffect } from "react";
import { getSocketHonorarios } from "@/lib/socket";

export interface HonorarioPayload {
  id?: string;
  empleadoId?: number;
  empleadoNombre?: string;
  mes?: number;
  anio?: number;
  periodo?: string;
  estado?: string;
  mensaje?: string;
}

export function useHonorariosSocket(
  onHonorarioUpdated: (
    action: "subido" | "eliminado",
    data: HonorarioPayload,
  ) => void,
) {
  useEffect(() => {
    const socket = getSocketHonorarios();
    if (!socket) return;

    const handleSubido = (data: HonorarioPayload) => {
      onHonorarioUpdated("subido", data);
    };

    const handleEliminado = (data: HonorarioPayload) => {
      onHonorarioUpdated("eliminado", data);
    };

    socket.on("honorario:subido", handleSubido);
    socket.on("honorario:eliminado", handleEliminado);

    return () => {
      socket.off("honorario:subido", handleSubido);
      socket.off("honorario:eliminado", handleEliminado);
    };
  }, [onHonorarioUpdated]);
}
