import { api } from "@/lib/axios";

export type TipoCambioHorario = "asignacion" | "plantilla" | "registro";

export interface CambioHorario {
  id: string;
  tipo: TipoCambioHorario;
  id_empleado: string | null;
  empleado: string | null;
  id_horario: string | null;
  horario: string | null;
  fecha_afectada: string | null;
  hora_entrada_anterior: string | null;
  hora_salida_anterior: string | null;
  hora_entrada_nueva: string | null;
  hora_salida_nueva: string | null;
  detalle: string | null;
  modificado_por: string | null;
  modificado_por_nombre: string | null;
  modificado_en: string;
}

export interface FiltrosCambiosHorario {
  fecha?: string;
  desde?: string;
  hasta?: string;
  id_empleado?: string;
  tipo?: TipoCambioHorario;
}

export const historialHorarioService = {
  listar: async (filtros: FiltrosCambiosHorario): Promise<CambioHorario[]> => {
    const res: any = await api.get("/horarios/cambios", { params: filtros });
    const body = res?.data ?? res;
    return Array.isArray(body) ? body : (body?.data ?? []);
  },
};
