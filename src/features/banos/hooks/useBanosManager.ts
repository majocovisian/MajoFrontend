"use client";
import { useCallback, useEffect, useState } from "react";
import { getSocketBanos } from "@/lib/socket";
import api from "@/lib/api";
import type { Bano } from "@/types/bano.types";

export function useBanosManager() {
  const [banos, setBanos] = useState<Bano[]>([]);
  const [loading, setLoading] = useState(true);

  const cargarBanos = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api.get("/banos");
      setBanos(res.data || []);
    } catch (error) {
      console.error("Error cargando baños:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    cargarBanos();

    const socket = getSocketBanos();
    if (!socket) return;

    const handleCambio = () => {
      cargarBanos();
    };

    socket.on("banos:cambio", handleCambio);

    return () => {
      socket.off("banos:cambio", handleCambio);
    };
  }, [cargarBanos]);

  const ocupar = useCallback(async (banoId: string) => {
    try {
      await api.post(`/banos/${banoId}/ocupar`);
      await cargarBanos();
    } catch (error) {
      console.error("Error ocupando baño:", error);
      throw error;
    }
  }, [cargarBanos]);

  const liberar = useCallback(async (banoId: string, userId: string) => {
    try {
      await api.post(`/banos/${banoId}/liberar`, { userId });
      await cargarBanos();
    } catch (error) {
      console.error("Error liberando baño:", error);
      throw error;
    }
  }, [cargarBanos]);

  return {
    banos,
    loading,
    ocupar,
    liberar,
    recargar: cargarBanos,
  };
}