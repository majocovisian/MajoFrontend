import { useState, useEffect, useMemo } from "react";
import { rankingService } from "../services/rankingService";
import { TipoRanking, EntradaRanking } from "@/types/ranking.types";

export function useRanking() {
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

  const data = useMemo(() => rankingService.getRankingData(activeTab), [activeTab]);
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
