// src/features/dashboard/services/adminDashboardService.ts
import { api } from "@/lib/axios";

export interface KpisHoy {
  empleadosActivos: number;
  asistenciaPorcentaje: number;
  presentes: number;
  tardanzas: number;
  ausentes: number;
  activosNuevosMes: number;
  presentesAyer: number;
  tardanzasAyer: number;
  ausentesAyer: number;
}

export interface SerieDataPoint {
  periodo: string;
  temprano: number;
  tardanza: number;
  falta: number;
}

export interface RegistroReciente {
  id: string;
  nombre: string;
  estado: "Puntual" | "Tardanza";
  hora: string | null;
  foto: string | null;
  tipoEmpleado?: "Empleado" | "Practicante"; 
}

export interface Top5Item {
  pos: number;
  nombre: string;
  porcentaje: number;
}

export interface DesgloseHoy {
  temprano: number;
  tardanza: number;
  falta: number;
  descanso: number; 
}

export interface PanelAdminResponse {
  kpisHoy: KpisHoy;
  serie: SerieDataPoint[];
  registrosRecientes: RegistroReciente[];
  top5Mes: Top5Item[];
  desgloseHoy: DesgloseHoy;
}

const extraerBody = <T>(res: any): T => (res?.data ?? res) as T;

export const adminDashboardService = {
  getPanelAdmin: async (
    periodo: "diario" | "semanal" | "mensual" = "semanal",
  ): Promise<PanelAdminResponse> => {
    const res = await api.get(`/estadisticas/panel-admin`, {
      params: { periodo },
    });
    return extraerBody<PanelAdminResponse>(res);
  },
};
