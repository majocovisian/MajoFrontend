import { planillaFacturasMock } from "@/mocks/facturas.mock";
import type { Factura } from "@/types/factura.types";

function formatFileSize(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function buildFacturaFileName(factura: Pick<Factura, "empleado" | "periodo">) {
  const employee = factura.empleado
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .toUpperCase();
  const period = factura.periodo.replace(/\s+/g, "_").toUpperCase();
  return `${employee}_FACTURA_PAGO_${period}.pdf`;
}

export const facturasService = {
  getFacturas: (): Factura[] => {
    return planillaFacturasMock;
  },
  getFacturaById: (id: number): Factura | undefined => planillaFacturasMock.find((factura) => factura.id === id),

  updateFactura: async (id: number, file: File): Promise<Partial<Factura>> => {
    // Simular carga y retorno de URL temporal
    await new Promise(resolve => setTimeout(resolve, 1000));
    return {
      estado: "Subida",
      fileUrl: URL.createObjectURL(file),
      fecha: new Date().toISOString().slice(0, 16).replace("T", " "),
      fileName: file.name,
      fileType: file.type || "application/pdf",
      fileSize: formatFileSize(file.size),
      subidoPor: "Admin",
      reemplazadaPorAdmin: true,
    };
  },

  deleteFactura: (id: number): void => {
    console.log(`Factura ${id} eliminada (simulado)`);
  }
};
