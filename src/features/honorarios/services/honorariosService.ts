import { recibosHonorariosMock } from "@/mocks/honorarios.mock";
import type { ReciboHonorarios } from "@/types/honorario.types";

function formatFileSize(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function buildReceiptFileName(recibo: Pick<ReciboHonorarios, "empleado" | "periodo">) {
  const employee = recibo.empleado
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .toUpperCase();
  const period = recibo.periodo.replace(/\s+/g, "_").toUpperCase();
  return `${employee}_RECIBO_${period}.pdf`;
}

export const honorariosService = {
  getRecibos: (): ReciboHonorarios[] => {
    return recibosHonorariosMock;
  },
  getReciboById: (id: number): ReciboHonorarios | undefined => recibosHonorariosMock.find((recibo) => recibo.id === id),

  uploadRecibo: async (id: number, file: File): Promise<Partial<ReciboHonorarios>> => {
    // Simular carga
    await new Promise(resolve => setTimeout(resolve, 1000));
    return {
      estado: "Subido",
      fileUrl: URL.createObjectURL(file),
      fecha: new Date().toISOString().slice(0, 16).replace("T", " "),
      fileName: file.name,
      fileType: file.type || "application/pdf",
      fileSize: formatFileSize(file.size),
      subidoPor: "Admin",
      reemplazadoPorAdmin: true,
    };
  },

  deleteRecibo: (id: number): void => {
    console.log(`Recibo ${id} eliminado (simulado)`);
  }
};
