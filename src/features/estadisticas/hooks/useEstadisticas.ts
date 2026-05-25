import { useState, useEffect, useMemo } from "react";
import { estadisticasService } from "../services/estadisticasService";
import { EstadisticaFiltros } from "@/types/estadisticas.types";

export function useEstadisticas() {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [showStats, setShowStats] = useState(false);

  // Estados de filtros
  const [filtros, setFiltros] = useState<EstadisticaFiltros>({
    tipoEmpleado: "",
    cargo: "",
    area: "",
    empleado: "",
    anio: "2025",
    mes: "10",
    dia: "",
  });

  useEffect(() => {
    const clock = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(clock);
  }, []);

  const updateFiltro = (field: keyof EstadisticaFiltros, value: string) => {
    setFiltros(prev => ({ ...prev, [field]: value }));
  };

  const clearFilters = () => {
    setShowStats(false);
    setFiltros({
      tipoEmpleado: "",
      cargo: "",
      area: "",
      empleado: "",
      anio: "2025",
      mes: "10",
      dia: "",
    });
  };

  const filteredCalendarData = useMemo(() => {
    return estadisticasService.getCalendarData(filtros);
  }, [filtros]);

  const metrics = useMemo(() => {
    return estadisticasService.getMetrics();
  }, []);

  const formattedTime = currentTime.toLocaleTimeString("es-PE", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });

  const formattedDate = currentTime.toLocaleDateString("es-PE", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return {
    filtros,
    updateFiltro,
    clearFilters,
    showStats,
    setShowStats,
    filteredCalendarData,
    metrics,
    formattedTime,
    formattedDate,
  };
}
