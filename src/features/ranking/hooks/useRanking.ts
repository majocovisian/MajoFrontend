import { useState, useEffect, useMemo } from "react";
import { rankingService } from "../services/rankingService";
import { EntradaRanking, TipoRanking } from "@/types/ranking.types";
import type { LayoutRole } from "@/features/layout/types/layout.types";

const emptyMetrics = {
  promedioAsistencia: "0%",
  ventasTotales: 0,
  metaMensual: 100,
};

export function useRanking(role: LayoutRole = "admin", userId?: number) {
  const [activeTab, setActiveTab] = useState<TipoRanking>("asistencia");
  const [isLoading, setIsLoading] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [data, setData] = useState<EntradaRanking[]>([]);
  const [metrics, setMetrics] = useState(emptyMetrics);

  useEffect(() => {
    const clock = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(clock);
  }, []);

  useEffect(() => {
    let active = true;

    const load = async () => {
      setIsLoading(true);
      try {
        const [nextData, nextMetrics] = await Promise.all([
          rankingService.getRankingData(activeTab, { role, userId }),
          rankingService.getMetricasRanking(activeTab, { role, userId }),
        ]);

        if (!active) return;
        setData(nextData);
        setMetrics(nextMetrics);
      } catch {
        if (!active) return;
        setData([]);
        setMetrics(emptyMetrics);
      } finally {
        if (active) setIsLoading(false);
      }
    };

    load();
    return () => {
      active = false;
    };
  }, [activeTab, role, userId]);

  const top3 = useMemo(() => data.slice(0, 3), [data]);

  return {
    activeTab,
    setActiveTab,
    isLoading,
    currentTime,
    data,
    top3,
    metrics,
  };
}
