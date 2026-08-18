// src/features/dashboard/hooks/useAdminDashboard.ts
"use client";
import { useState, useEffect, useCallback } from "react";
import { adminDashboardService } from "../services/adminDashboardService";
import type {
  KpisHoy,
  SerieDataPoint,
  RegistroReciente,
  Top5Item,
} from "../services/adminDashboardService";
import { getSocketAsistencia, getSocketEstadisticas } from "@/lib/socket";

type Period = "diario" | "semanal" | "mensual";

export function useAdminDashboard() {
  const [period, setPeriod] = useState<Period>("semanal");
  const [kpisHoy, setKpisHoy] = useState<KpisHoy | null>(null);
  const [serie, setSerie] = useState<SerieDataPoint[]>([]);
  const [registrosRecientes, setRegistrosRecientes] = useState<
    RegistroReciente[]
  >([]);
  const [top5Mes, setTop5Mes] = useState<Top5Item[]>([]);
  const [loading, setLoading] = useState(true);

  const cargar = useCallback(async (p: Period, silencioso = false) => {
    if (!silencioso) setLoading(true);
    try {
      const data = await adminDashboardService.getPanelAdmin(p);
      setKpisHoy(data.kpisHoy);
      setSerie(data.serie);
      setRegistrosRecientes(data.registrosRecientes);
      setTop5Mes(data.top5Mes);
    } catch (err) {
      console.error("Error cargando panel admin:", err);
    } finally {
      if (!silencioso) setLoading(false);
    }
  }, []);

  useEffect(() => {
    cargar(period);
  }, [period, cargar]);

  // Refresco silencioso cuando alguien marca o el admin edita
  useEffect(() => {
    const sAsis = getSocketAsistencia();
    const sEst = getSocketEstadisticas();

    const onAsis = () => cargar(period, true);
    const onEst = () => cargar(period, true);

    sAsis?.on("asistencia:cambio", onAsis);
    sEst?.on("estadisticas:registro", onEst);

    return () => {
      sAsis?.off("asistencia:cambio", onAsis);
      sEst?.off("estadisticas:registro", onEst);
    };
  }, [period, cargar]);

  return {
    period,
    setPeriod,
    kpisHoy,
    serie,
    registrosRecientes,
    top5Mes,
    loading,
    recargar: () => cargar(period),
  };
}
