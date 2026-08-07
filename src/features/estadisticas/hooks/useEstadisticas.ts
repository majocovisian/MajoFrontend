import { useState, useEffect, useMemo } from "react";
import { estadisticasService } from "../services/estadisticasService";
import type {
  EstadisticaFiltros,
  MetricCardData,
  CalendarDayData,
} from "@/types/estadisticas.types";
import type { UserRole } from "@/types/auth.types";

// Empleado minimo para el combobox buscable
interface EmpleadoOption {
  id_empleado: string;
  nombres: string;
  apellidos: string;
}

// Filtros reducidos a 3 campos segun acuerdo: empleado + mes + anio
const filtrosIniciales: EstadisticaFiltros = {
  empleadoId: "",
  mes: String(new Date().getMonth() + 1),
  anio: String(new Date().getFullYear()),
};

export function useEstadisticas(role: UserRole) {
  const [filtros, setFiltros] = useState<EstadisticaFiltros>(filtrosIniciales);
  const [filtroEstado, setFiltroEstado] = useState<
    "activo" | "inactivo" | "todos"
  >("activo");

  // Filtros aplicados (solo se actualizan al pulsar "Aplicar Filtro")
  const [filtrosAplicados, setFiltrosAplicados] =
    useState<EstadisticaFiltros | null>(null);

  const [empleados, setEmpleados] = useState<EmpleadoOption[]>([]);
  const [calendarData, setCalendarData] = useState<CalendarDayData[]>([]);
  const [metrics, setMetrics] = useState<MetricCardData[]>([]);
  const [loading, setLoading] = useState(false);
  const [now, setNow] = useState(new Date());

  // Reloj del header (hora y fecha actualizadas cada minuto)
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(t);
  }, []);

  // Carga la lista de empleados segun rol al montar (una sola linea, tecnico)
  useEffect(() => {
    let activo = true;
    estadisticasService
      .getEmpleados(filtroEstado)
      .then((data) => {
        if (activo) setEmpleados(data);
      })
      .catch((err) => console.error("Error cargando empleados", err));
    return () => {
      activo = false;
    };
  }, [role, filtroEstado]);

  // Llama a la API real con los filtros aplicados y pobla calendario + KPIs
  const cargarResumen = async (f: EstadisticaFiltros) => {
    if (!f.empleadoId) return;
    setLoading(true);
    try {
      const { data, metrics: m } = await estadisticasService.getResumen(f);
      setCalendarData(data);
      setMetrics(m);
    } catch (err: any) {
      console.error("Error cargando resumen", err);
      setCalendarData([]);
      setMetrics([]);
    } finally {
      setLoading(false);
    }
  };

  // Actualiza un campo del filtro (empleado, mes o anio)
  const updateFiltro = <K extends keyof EstadisticaFiltros>(
    key: K,
    value: EstadisticaFiltros[K],
  ) => {
    setFiltros((prev) => ({ ...prev, [key]: value }));
  };

  // Al limpiar, volver a activo por defecto
  const clearFilters = () => {
    setFiltros(filtrosIniciales);
    setFiltroEstado("activo");
    setFiltrosAplicados(null);
    setCalendarData([]);
    setMetrics([]);
  };

  // Aplica los filtros actuales: valida empleado y dispara la llamada a la API
  const applyFilters = () => {
    if (!filtros.empleadoId) return;
    const f = { ...filtros };
    setFiltrosAplicados(f);
    cargarResumen(f);
  };

  // Solo mostrar stats cuando se haya aplicado un filtro con empleado valido
  const showStats = !!filtrosAplicados && calendarData.length > 0;

  // Formatea minutos totales a HH:MM para las cards de tiempo
  const formatMinutesToHHMM = (minutos: number): string => {
    const h = Math.floor(minutos / 60);
    const m = minutos % 60;
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
  };

  const formattedTime = useMemo(
    () =>
      now.toLocaleTimeString("es-PE", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      }),
    [now],
  );

  const formattedDate = useMemo(
    () =>
      now.toLocaleDateString("es-PE", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      }),
    [now],
  );

  return {
    filtros,
    updateFiltro,
    clearFilters,
    applyFilters,
    loading,
    empleados,
    showStats,
    calendarData,
    metrics,
    formatMinutesToHHMM,
    formattedTime,
    formattedDate,
    filtroEstado,
    setFiltroEstado,
  };
}
