// src/features/banos/hooks/useHistorialBanoHoy.ts
"use client";
import { useState, useEffect, useCallback } from "react";
import { banosService } from "../services/banosService";
import { getSocketBanos } from "@/lib/socket";
import type { HistorialBanoItem } from "@/types/bano.types";

export function useHistorialBanoHoy(enabled: boolean) {
  const [historial, setHistorial] = useState<HistorialBanoItem[]>([]);
  const [loading, setLoading] = useState(true);

  const cargar = useCallback(async () => {
    if (!enabled) return;
    try {
      const data = await banosService.historialHoy();
      setHistorial(data);
    } catch (err) {
      console.error("Error cargando historial de baños:", err);
    } finally {
      setLoading(false);
    }
  }, [enabled]);

  useEffect(() => {
    if (enabled) cargar();
  }, [enabled, cargar]);

  // ✅ Refresca al instante cuando cualquiera ocupa/libera un baño
  useEffect(() => {
    if (!enabled) return;
    const socket = getSocketBanos();
    if (!socket) return;
    const handleActualizado = () => cargar();
    socket.on("bano:actualizado", handleActualizado);
    return () => {
      socket.off("bano:actualizado", handleActualizado);
    };
  }, [enabled, cargar]);

  // Respaldo por si el socket falla
  useEffect(() => {
    if (!enabled) return;
    const iv = setInterval(cargar, 30_000);
    return () => clearInterval(iv);
  }, [enabled, cargar]);

  return { historial, loading, recargar: cargar };
}
