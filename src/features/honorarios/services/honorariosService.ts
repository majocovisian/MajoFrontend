import { recibosHonorariosMock } from "@/mocks/honorarios.mock";
import { ReciboHonorarios } from "@/types/honorario.types";

export const honorariosService = {
  getRecibos: (): ReciboHonorarios[] => {
    return recibosHonorariosMock;
  },

  uploadRecibo: async (id: number, file: File): Promise<Partial<ReciboHonorarios>> => {
    // Simular carga
    await new Promise(resolve => setTimeout(resolve, 1000));
    return {
      estado: "Subido",
      fileUrl: URL.createObjectURL(file),
      fecha: new Date().toLocaleDateString('es-ES', { year: '2-digit', month: '2-digit', day: '2-digit' })
    };
  },

  deleteRecibo: (id: number): void => {
    console.log(`Recibo ${id} eliminado (simulado)`);
  }
};
