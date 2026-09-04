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

  salidaAutomatica: async () => {
    const res = await api.post(`/asistencia/salida-automatica`);
    return extraerBody(res);
  },
};
