// src/features/estadisticas/hooks/useEstadisticas.ts
import { useState, useEffect, useMemo } from "react";
import { estadisticasService } from "../services/estadisticasService";
import { getSocketEstadisticas } from "@/lib/socket";
import type {
  EstadisticaFiltros,
  MetricCardData,
  CalendarDayData,
} from "@/types/estadisticas.types";
import type { UserRole } from "@/types/auth.types";

interface EmpleadoOption {
  id_empleado: string;
  nombres: string;
  apellidos: string;
}

const filtrosIniciales: EstadisticaFiltros = {
  empleadoId: "",
  mes: String(new Date().getMonth() + 1),
  anio: String(new Date().getFullYear()),
};

export function useEstadisticas(role: UserRole) {
  const [filtros, setFiltros] = useState<EstadisticaFiltros>(filtrosIniciales);
  const [filtroEstado, setFiltroEstado] = useState<
    "activo" | "inactivo" | "todos"
  >("activo"); // ✅ FIX: tipo genérico corregido
  const [filtrosAplicados, setFiltrosAplicados] =
    useState<EstadisticaFiltros | null>(null);
  const [empleados, setEmpleados] = useState<EmpleadoOption[]>([]);
  const [calendarData, setCalendarData] = useState<CalendarDayData[]>([]);
  const [metrics, setMetrics] = useState<MetricCardData[]>([]);
  const [loading, setLoading] = useState(false);
  const [now, setNow] = useState(new Date());

  // Reloj del header
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(t);
  }, []);

  // Lista de empleados según rol + filtro de estado
  useEffect(() => {
    let activo = true;
    estadisticasService
      .getEmpleados(filtroEstado)
      .then((data: unknown) => {
        if (!activo) return;
        if (Array.isArray(data)) {
          setEmpleados(data as EmpleadoOption[]);
          return;
        }
        setEmpleados([]);
      })
      .catch((err) => console.error("Error cargando empleados", err));
    return () => {
      activo = false;
    };
  }, [role, filtroEstado]);

  // silencioso = true → refresco por socket sin spinner ni parpadeo
  const cargarResumen = async (f: EstadisticaFiltros, silencioso = false) => {
    if (!f.empleadoId) return;
    if (!silencioso) setLoading(true);
    try {
      const { data, metrics: m } = await estadisticasService.getResumen(f);
      setCalendarData(data);
      setMetrics(m);
    } catch (err: any) {
      console.error("Error cargando resumen", err);
      if (!silencioso) {
        setCalendarData([]);
        setMetrics([]);
      }
    } finally {
      if (!silencioso) setLoading(false);
    }
  };

  // ✅ TIEMPO REAL: editar/borrar un registro refresca el mes al instante
  useEffect(() => {
    const s = getSocketEstadisticas();
    let timer: ReturnType<typeof setTimeout> | null = null;
    const onEvento = ({ tipo, payload }: any) => {
      const idVisto = filtrosAplicados?.empleadoId;
      if (!idVisto) return;
      // solo refresca si el cambio es del empleado que estás viendo
      if (
        payload?.id_empleado &&
        String(payload.id_empleado) !== String(idVisto)
      )
        return;
      // el cambio masivo dispara un evento por día: se agrupan en una sola recarga
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => cargarResumen(filtrosAplicados, true), 300);
    };
    s?.on("estadisticas:registro", onEvento);
    return () => {
      if (timer) clearTimeout(timer);
      s?.off("estadisticas:registro", onEvento);
    };
  }, [filtrosAplicados]);

  const updateFiltro = <K extends keyof EstadisticaFiltros>(
    key: K,
    value: EstadisticaFiltros[K],
  ) => {
    setFiltros((prev) => ({ ...prev, [key]: value }));
  };

  const clearFilters = () => {
    setFiltros(filtrosIniciales);
    setFiltroEstado("activo");
    setFiltrosAplicados(null);
    setCalendarData([]);
    setMetrics([]);
  };

  const applyFilters = () => {
    if (!filtros.empleadoId) return;
    const f = { ...filtros };
    setFiltrosAplicados(f);
    cargarResumen(f);
  };

  const showStats = !!filtrosAplicados && calendarData.length > 0;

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
    filtrosAplicados,
  };
}
