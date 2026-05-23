import { mockJustificaciones } from "@/mocks/justificaciones.mock";

export const justificacionesService = {
  getJustificaciones: async () => {
    // Simular delay de API
    return new Promise((resolve) => {
      setTimeout(() => resolve(mockJustificaciones), 500);
    });
  },

  approveJustificacion: async (id: number | string, comentario: string) => {
    console.log(`Justificación ${id} aprobada con comentario: ${comentario}`);
    return { success: true };
  },

  rejectJustificacion: async (id: number | string, motivo: string) => {
    console.log(`Justificación ${id} rechazada por: ${motivo}`);
    return { success: true };
  }
};
