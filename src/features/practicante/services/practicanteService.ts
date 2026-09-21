// src/features/practicante/services/practicanteService.ts
import api from "@/lib/api";

export interface EstadoPracticante {
  sesionAbierta: boolean;
  diaFinalizado: boolean;
  pausaActiva: "break" | "almuerzo" | "bano" | "tiempo" | null;
  pausaInicio: string | null;
  breakUsado: boolean;
  almuerzoUsado: boolean;
  minutosHoy: number;
  minutosSemana: number;
  debidasSemana: number;
  minutosMes: number;
  debidasMes: number;
  extrasMes: number;
  banoUsadoSeg: number;
}

export const practicanteService = {
  estado: async (): Promise<EstadoPracticante> => {
    try {
      const res = await api.get("/practicante/estado");
      return res as unknown as EstadoPracticante;
    } catch (error: any) {
      console.error(
        `[practicanteService.estado] ${error?.response?.status}:`,
        error?.message,
      );
      throw error;
    }
  },

  entrada: async () => {
    try {
      const res = await api.post("/practicante/entrada");
      return res;
    } catch (error: any) {
      const status = error?.response?.status;
      const message =
        error?.response?.data?.message || error?.message || "Error desconocido";

      console.error(`[practicanteService.entrada] ${status}: ${message}`);

      const customError = new Error(message);
      (customError as any).status = status;
      throw customError;
    }
  },

  // ✅ NUEVO MÉTODO PARA EL MODELO DIARIO
  reanudar: async () => {
    try {
      const res = await api.post("/practicante/reanudar");
      return res;
    } catch (error: any) {
      const message = error?.response?.data?.message || error?.message;
      console.error(
        `[practicanteService.reanudar] ${error?.response?.status}: ${message}`,
      );
      throw error;
    }
  },

  pausa: async (tipo?: "break" | "almuerzo" | "bano" | "parar_horas") => {
    try {
      const res = await api.post("/practicante/pausa", { tipo });
      return res;
    } catch (error: any) {
      const message = error?.response?.data?.message || error?.message;
      console.error(
        `[practicanteService.pausa] ${error?.response?.status}: ${message}`,
      );
      throw error;
    }
  },

  pararHoras: async () => {
    try {
      // En el nuevo modelo, parar horas es simplemente una pausa especial
      const res = await api.post("/practicante/pausa", { tipo: "parar_horas" });
      return res;
    } catch (error: any) {
      const message = error?.response?.data?.message || error?.message;
      console.error(
        `[practicanteService.pararHoras] ${error?.response?.status}: ${message}`,
      );
      throw error;
    }
  },

  finalizarDia: async () => {
    try {
      const res = await api.post("/practicante/finalizar-dia");
      return res;
    } catch (error: any) {
      const message = error?.response?.data?.message || error?.message;
      console.error(
        `[practicanteService.finalizarDia] ${error?.response?.status}: ${message}`,
      );
      throw error;
    }
  },

  estadisticas: async (periodo?: string) => {
    try {
      const res = await api.get(
        `/practicante/estadisticas${periodo ? `?periodo=${periodo}` : ""}`,
      );
      return res ?? {};
    } catch (error: any) {
      console.error(
        `[practicanteService.estadisticas] ${error?.response?.status}:`,
        error?.message,
      );
      throw error;
    }
  },
};
