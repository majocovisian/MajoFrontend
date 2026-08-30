"use client";

import { useEffect } from "react";
import { getSocketEquipos } from "@/lib/socket";

export function useEquiposSocket(onEquiposUpdated: () => void) {
  useEffect(() => {
    const socket = getSocketEquipos();
    if (!socket) return;

    const handleCreado = () => onEquiposUpdated();
    const handleActualizado = () => onEquiposUpdated();
    const handleEliminado = () => onEquiposUpdated();
    const handleFusionado = () => onEquiposUpdated();
    const handleGrupoActualizado = () => onEquiposUpdated();
    const handleGrupoEliminado = () => onEquiposUpdated();

    socket.on("equipo:creado", handleCreado);
    socket.on("equipo:actualizado", handleActualizado);
    socket.on("equipo:eliminado", handleEliminado);
    socket.on("equipo:fusionado", handleFusionado);
    socket.on("grupo:actualizado", handleGrupoActualizado);
    socket.on("grupo:eliminado", handleGrupoEliminado);

    return () => {
      socket.off("equipo:creado", handleCreado);
      socket.off("equipo:actualizado", handleActualizado);
      socket.off("equipo:eliminado", handleEliminado);
      socket.off("equipo:fusionado", handleFusionado);
      socket.off("grupo:actualizado", handleGrupoActualizado);
      socket.off("grupo:eliminado", handleGrupoEliminado);
    };
  }, [onEquiposUpdated]);
}
