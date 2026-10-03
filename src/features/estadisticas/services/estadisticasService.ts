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

const extraerBody = <T>(res: any): T => (res?.data ?? res) as T;

const minutosToHHMM = (minutos: number): string => {
  const h = Math.floor(minutos / 60);
  const m = minutos % 60;
  return `${h} h ${m} min`;
};

export const estadisticasService = {
  getResumen: async (filtros: EstadisticaFiltros) => {
    const { anio, mes, empleadoId } = filtros;
    const res = await api.get(`/estadisticas/${anio}/${mes}/${empleadoId}`);
    const { usuario, dias, kpisMensual } =
      extraerBody<ResumenPorRutaResponse>(res);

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
        horarioProgramado: d.horario_programado ?? null,
        sinHorario: !!d.sin_horario,
        horarioId: d.horario_id ?? null,
        horarioNombre: d.horario_nombre ?? null,
        editableMasivo: d.editable_masivo !== false,
        motivoBloqueoMasivo: d.motivo_bloqueo_masivo ?? null,
        semanaISO: d.semanaISO,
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

  getEmpleados: async (estado: "activo" | "inactivo" | "todos" = "activo") => {
    const res = await api.get(`/estadisticas/empleados`, {
      params: { estado },
    });
    return extraerBody(res);
  },

  actualizarRegistro: async (registroId: string, dto: any) => {
    const res = await api.put(`/estadisticas/registro/${registroId}`, dto);
    return extraerBody(res);
  },

  eliminarRegistro: async (registroId: string) => {
    const res = await api.delete(`/estadisticas/registro/${registroId}`);
    return extraerBody(res);
  },

  getDetalleDia: async (empleadoId: string, fecha: string) => {
    const res = await api.get(`/estadisticas/dia/${empleadoId}/${fecha}`);
    return extraerBody(res);
  },

  // ✅ ACTUALIZADO: Ahora acepta fecha opcional para consultar días anteriores
  getReporteDia: async (
    modo: "recientes" | "todos" = "recientes",
    search = "",
    tipoUsuario: "empleado" | "practicante" = "empleado",
    fecha?: string, // ✅ NUEVO: YYYY-MM-DD; si es undefined, el backend usa hoy
  ) => {
    const res = await api.get(`/estadisticas/reporte-dia`, {
      params: {
        modo,
        search,
        tipoUsuario,
        ...(fecha ? { fecha } : {}),
      },
    });
    return extraerBody(res);
  },
};
