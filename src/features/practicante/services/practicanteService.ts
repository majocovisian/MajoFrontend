// src/features/practicante/services/practicanteService.ts
import api from "@/lib/api";

export interface EstadoPracticante {
    sesionAbierta: boolean;
    diaFinalizado: boolean;
    pausaActiva: "break" | "almuerzo" | "bano" | null;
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

const extractData = <T>(res: any): T => {
    if (res?.data?.data) return res.data.data as T;
    return res?.data as T;
};

export const practicanteService = {
    estado: async (): Promise<EstadoPracticante> => {
        try {
            const res = await api.get("/practicante/estado");
            return extractData<EstadoPracticante>(res);
        } catch (error: any) {
            console.error("[practicanteService.estado]", error?.response?.status, error?.message);
            throw error;
        }
    },

    entrada: async () => {
        try {
            const res = await api.post("/practicante/entrada");
            return extractData(res);
        } catch (error: any) {
            console.error("[practicanteService.entrada]", error?.response?.status, error?.message);
            throw error;
        }
    },

    pausa: async (tipo?: "break" | "almuerzo" | "bano") => {
        const res = await api.post("/practicante/pausa", { tipo }); 
        return res?.data ?? res;
    },

    pararHoras: async () => {
        try {
            const res = await api.post("/practicante/parar-horas");
            return extractData(res);
        } catch (error: any) {
            console.error("[practicanteService.pararHoras]", error?.response?.status, error?.message);
            throw error;
        }
    },

    finalizarDia: async () => {
        try {
            const res = await api.post("/practicante/finalizar-dia");
            return extractData(res);
        } catch (error: any) {
            console.error("[practicanteService.finalizarDia]", error?.response?.status, error?.message);
            throw error;
        }
    },

    estadisticas: async (periodo?: string) => {
        const res = await api.get(`/practicante/estadisticas${periodo ? `?periodo=${periodo}` : ""}`);
        return res?.data ?? res;
    },
};