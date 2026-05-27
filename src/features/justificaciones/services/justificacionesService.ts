import { mockJustificaciones } from "@/mocks/justificaciones.mock";
import type { Justificacion } from "@/types/justificacion.types";

export const justificacionesService = {
  getJustificacionesSnapshot: (): Justificacion[] => mockJustificaciones,

  getJustificaciones: async (): Promise<Justificacion[]> => {
    // Simular delay de API
    return new Promise((resolve) => {
      setTimeout(() => resolve(mockJustificaciones), 500);
    });
  },

  approveJustificacion: async (id: number | string, comentario: string): Promise<{ success: boolean }> => {
    console.log(`Justificación ${id} aprobada con comentario: ${comentario}`);
    return { success: true };
  },

  rejectJustificacion: async (id: number | string, motivo: string): Promise<{ success: boolean }> => {
    console.log(`Justificación ${id} rechazada por: ${motivo}`);
    return { success: true };
  }
};
