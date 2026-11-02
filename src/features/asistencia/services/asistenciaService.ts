import { api } from "@/lib/axios";
import type { DiaCalendario, EstadoDiaResponse, TipoMarca } from "@/types/asistencia.types";

const extraerBody = <T>(res: any): T => (res?.data ?? res) as T;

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
};
