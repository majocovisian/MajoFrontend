import { useState, useEffect, useMemo } from "react";
import { estadisticasService } from "../services/estadisticasService";
import { EstadisticaFiltros } from "@/types/estadisticas.types";
import type { UserRole } from "@/types/auth.types";

export function useEstadisticas(role: UserRole = "admin") {
  const [currentTime, setCurrentTime] = useState<Date | null>(null);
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
    fechaDesde: "",
    fechaHasta: "",
  });

  useEffect(() => {
    setCurrentTime(new Date());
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
      fechaDesde: "",
      fechaHasta: "",
    });
  };

  const filteredCalendarData = useMemo(() => {
    return estadisticasService.getCalendarData(filtros, role);
  }, [filtros, role]);

  const metrics = useMemo(() => {
    return estadisticasService.getMetrics(role);
  }, [role]);

  const formattedTime = currentTime?.toLocaleTimeString("es-PE", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).replace('a. m.', 'AM').replace('p. m.', 'PM');

  const formattedDate = currentTime?.toLocaleDateString("es-PE", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }) || "";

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
