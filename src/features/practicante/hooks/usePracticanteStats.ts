// src/features/practicante/hooks/usePracticanteStats.ts
"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { practicanteService } from "../services/practicanteService";
import { getSocketEstadisticas } from "@/lib/socket";

export interface StatsPracticante {
  periodo: string;
  cards: {
    asistencias: number;
    faltas: number;
    ausencias?: number;
    horasLaboradasMin: number;
    horasDebidasMin: number;
    justificaciones: number;
    excesoBanoMin: number;
    horasDeMasMin: number;
  };
  calendario: {
    fecha: string;
    estado: string;
    minutos: number;
    entrada: string | null;
    inicioBreak: string | null;
    finBreak: string | null;
    inicioAlmuerzo: string | null;
    finAlmuerzo: string | null;
    salida: string | null;
    tiempoBanoSeg: number;
  }[];
}

export function usePracticanteStats(activo: boolean) {
  const [stats, setStats] = useState<StatsPracticante | null>(null);
  const [loading, setLoading] = useState(false);

  // Inicializar con el mes actual en formato YYYY-MM
  const [periodo, setPeriodo] = useState<string>(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
  });

  const cargar = useCallback(
    async (p: string) => {
      if (!activo) return;

      setLoading(true);
      try {
        // ✅ Tu interceptor ya devuelve response.data, así que 'res' es directamente StatsPracticante
        const res = await practicanteService.estadisticas(p);

        // Protección por si el backend devuelve null/undefined
        if (res && typeof res === "object") {
          setStats(res as unknown as StatsPracticante);
        } else {
          console.warn("Respuesta de estadísticas inválida:", res);
          setStats(null);
        }
      } catch (e) {
        console.error(`Error cargando estadísticas para ${p}:`, e);
        setStats(null); // Limpiar estado en caso de error
      } finally {
        setLoading(false);
      }
    },
    [activo],
  );

  // Recargar cuando cambia el periodo o se activa el componente
  useEffect(() => {
    cargar(periodo);
  }, [activo, periodo, cargar]);

  useEffect(() => {
    if (!activo) return;
    const s = getSocketEstadisticas();
    const onCambio = () => cargar(periodo);
    s?.on("estadistica:actualizada", onCambio);
    return () => {
      s?.off("estadistica:actualizada", onCambio);
    };
  }, [activo, periodo, cargar]);

  const [periodoMin, periodoMax] = useMemo(() => {
    const hoy = new Date();
    const fmt = (d: Date) =>
      `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
    const actual = new Date(Date.UTC(hoy.getFullYear(), hoy.getMonth(), 1));
    const anterior = new Date(Date.UTC(hoy.getFullYear(), hoy.getMonth() - 1, 1));
    return [fmt(anterior), fmt(actual)];
  }, []);

  const puedeRetroceder = periodo > periodoMin;
  const puedeAvanzar = periodo < periodoMax;

  const cambiarMes = (delta: number) =>
    setPeriodo((prev) => {
      const [a, m] = prev.split("-").map(Number);
      const d = new Date(Date.UTC(a, m - 1 + delta, 1));
      const next = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
      if (next < periodoMin || next > periodoMax) return prev;
      return next;
    });

  return {
    stats,
    periodo,
    loading,
    cambiarMes,
    puedeRetroceder,
    puedeAvanzar,
  };
}
