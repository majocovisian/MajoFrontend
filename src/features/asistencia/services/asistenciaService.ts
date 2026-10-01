// src/features/asistencia/services/asistenciaService.ts
import { api } from "@/lib/axios";
import type {
  HorarioRegistro,
  ReporteDiario,
  TipoMarca,
  DiaCalendario,
} from "@/types/asistencia.types";
import type { BanoTurno, BanoDiario } from "@/types/bano.types";

const extraerBody = <T>(res: any): T => (res?.data ?? res) as T;

export interface EstadoDiaResponse {
  registro: HorarioRegistro | null;
  reporte: ReporteDiario | null;
  turnoBanoActivo: BanoTurno | null;
  banoDiario: BanoDiario | null;
  horarioHoy?: { es_laborable: boolean; hora_entrada: string | null; hora_salida: string | null } | null;
  limites?: { break_min: number; almuerzo_min: number; ventana_entrada_min: number } | null;
}

export interface DiaCalendarioMensual {
  fecha: string;
  diaSemana: number; // 1 (lunes) - 7 (domingo)
  estado: string;
  color: string;
  motivo?: string;
  entrada: string | null;
  salida: string | null;
  /** Solo en la libreta de empleados (datos de Estadísticas) */
  laborable?: boolean;
  futuro?: boolean;
  tardanza?: boolean;
  breakExcedido?: boolean;
  almuerzoExcedido?: boolean;
  inicioBreak?: string | null;
  finBreak?: string | null;
  inicioAlmuerzo?: string | null;
  finAlmuerzo?: string | null;
}

export interface MetricasCalendarioMensual {
  asistenciaPct: number;
  tardanzasPct: number;
  ausenciasPct: number;
}

export interface CalendarioMensualResponse {
  dias: DiaCalendarioMensual[];
  metricas: MetricasCalendarioMensual;
}

// ✅ SIN obtenerEstadisticasMensuales: eso vive en estadisticasService
export const asistenciaService = {
  obtenerEstadoDelDia: async (
    idEmpleado: string,
  ): Promise<EstadoDiaResponse> => {
    const res = await api.get(`/asistencia/estado-dia/${idEmpleado}`);
    return extraerBody<EstadoDiaResponse>(res);
  },

  registrarTiempo: async (tipo: TipoMarca) => {
    const res = await api.post(`/asistencia/registrar`, { tipo });
    return extraerBody(res);
  },

  obtenerCalendarioSemanal: async (
    idEmpleado: string,
    fecha: string,
  ): Promise<DiaCalendario[]> => {
    const res = await api.get(`/asistencia/calendario-semanal/${idEmpleado}`, {
      params: { fecha },
    });
    return extraerBody<DiaCalendario[]>(res);
  },

  obtenerCalendarioMensual: async (
    idEmpleado: string,
    anio: number,
    mes: number,
  ): Promise<CalendarioMensualResponse> => {
    const res = await api.get(`/asistencia/calendario-mensual/${idEmpleado}`, {
      params: { anio, mes },
    });
    return extraerBody<CalendarioMensualResponse>(res);
  },

  salidaAutomatica: async () => {
    const res = await api.post(`/asistencia/salida-automatica`);
    return extraerBody(res);
  },
};
