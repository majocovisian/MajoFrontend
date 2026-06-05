import { useState, useEffect, useMemo } from "react";
import { rankingService } from "../services/rankingService";
import { TipoRanking } from "@/types/ranking.types";
import type { LayoutRole } from "@/features/layout/types/layout.types";

export function useRanking(role: LayoutRole = "admin", userId?: number) {
  const [activeTab, setActiveTab] = useState<TipoRanking>("asistencia");
  const [isLoading, setIsLoading] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 700);
    const clock = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => {
      clearTimeout(timer);
      clearInterval(clock);
    };
  }, []);

  const data = useMemo(() => rankingService.getRankingData(activeTab, { role, userId }), [activeTab, role, userId]);
  const metrics = useMemo(() => rankingService.getMetricasRanking(), []);
  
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
