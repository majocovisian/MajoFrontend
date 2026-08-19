// src/features/estadisticas/services/estadisticasService.ts
import { api } from "@/lib/axios";
import type {
  EstadisticaFiltros,
  MetricCardData,
  CalendarDayData,
  UsuarioResumen,
  ResumenPorRutaResponse,
  KpisMensual,
} from "@/types/estadisticas.types";
import type { EstadisticasMensuales } from "@/types/asistencia.types";

export type { EstadisticaFiltros, MetricCardData, CalendarDayData };

// Convierte minutos totales a formato HH:MM
const minutosToHHMM = (minutos: number): string => {
  const h = Math.floor(minutos / 60);
  const m = minutos % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
};

// Desempaqueta el body considerando si el interceptor ya extrajo response.data
const extraerBody = <T>(res: any): T => (res?.data ?? res) as T;

export const estadisticasService = {
  // Resumen mensual completo: dias + tarjetas + kpis crudos
  getResumen: async (
    filtros: EstadisticaFiltros,
  ): Promise<{
    usuario: UsuarioResumen;
    data: CalendarDayData[];
    metrics: MetricCardData[];
    kpis: KpisMensual;
  }> => {
    const { anio, mes, empleadoId } = filtros;
    const res = await api.get(`/estadisticas/${anio}/${mes}/${empleadoId}`);
    const { usuario, dias, kpisMensual } =
      extraerBody<ResumenPorRutaResponse>(res);

    // Objeto dias { "YYYY-MM-DD": {...} } -> array plano ordenado
    const data: CalendarDayData[] = Object.values(dias)
      .map((d) => ({
        dia: d.dia,
        estado: d.estado,
        registroId: d.registroId,
        minutosTardanza: d.tardanza_minutos,
        entrada: d.entrada,
        inicioBreak: d.inicio_break,
        finBreak: d.fin_break,
        inicioAlmuerzo: d.inicio_almuerzo,
        finAlmuerzo: d.fin_almuerzo,
        salida: d.salida,
        feriado: d.feriado || null,
        exceso_bano: d.exceso_bano || 0,
        exceso_break: d.exceso_break || 0,
        exceso_almuerzo: d.exceso_almuerzo || 0,
        esLaborable: !!d.esLaborable,
        esFuturo: !!d.esFuturo,
        justificacionDetalle: d.justificacionDetalle || null,
      }))
      .sort((a, b) => a.dia - b.dia);

    const metrics: MetricCardData[] = [
      { t: "ASISTENCIAS", v: String(kpisMensual.asistencias) },
      { t: "PUNTUAL", v: String(kpisMensual.puntual) },
      { t: "TARDANZAS", v: String(kpisMensual.tardanza) },
      { t: "FALTAS", v: String(kpisMensual.falta) },
      { t: "JUSTIFICACIONES", v: String(kpisMensual.justificaciones) },
      { t: "T. TARDANZA", v: minutosToHHMM(kpisMensual.tiempoTardanzaMinutos) },
      { t: "T. BAÑO", v: minutosToHHMM(kpisMensual.tiempoBanoMinutos) },
    ];

    return { usuario, data, metrics, kpis: kpisMensual };
  },

  // Lista de empleados para el combobox (filtro de estado solo admin)
  getEmpleados: async (
    estado: "activo" | "inactivo" | "todos" = "activo",
  ): Promise<
    {
      id_empleado: string;
      nombres: string;
      apellidos: string;
      usuario?: { estado: string };
    }[]
  > => {
    const res = await api.get(`/estadisticas/empleados`, {
      params: { estado },
    });
    return extraerBody(res);
  },

  // Estadisticas mensuales del panel del empleado (fallback)
  getResumenMensualEmpleado: async (
    empleadoId: string,
    mesStr: string,
  ): Promise<EstadisticasMensuales> => {
    const res = await api.get(`/estadisticas/mensual/${empleadoId}`, {
      params: { mes: mesStr },
    });
    return extraerBody<EstadisticasMensuales>(res);
  },

  // Editar registro (lapiz) - Admin todo, Supervisor solo entrada
  actualizarRegistro: async (registroId: string, dto: any) => {
    const res = await api.put(`/estadisticas/registro/${registroId}`, dto);
    return extraerBody(res);
  },

  // Eliminar registro (solo admin)
  eliminarRegistro: async (registroId: string) => {
    const res = await api.delete(`/estadisticas/registro/${registroId}`);
    return extraerBody(res);
  },

  // Detalle completo de un dia (metricas + feriado + snapshot)
  getDetalleDia: async (empleadoId: string, fecha: string) => {
    const res = await api.get(`/estadisticas/dia/${empleadoId}/${fecha}`);
    return extraerBody(res);
  },

  getReporteDia: async (
    modo: "recientes" | "todos" = "recientes",
    search = "",
  ): Promise<{
    kpis: {
      total: number;
      asistieron: number;
      puntuales: number;
      tardanzas: number;
      ausentes: number;
    };
    registros: any[];
    empleados: { id: string; nombre: string }[];
    modo: string;
    fecha: string;
  }> => {
    const res = await api.get(`/estadisticas/reporte-dia`, {
      params: { modo, search },
    });
    return extraerBody(res);
  },
};
