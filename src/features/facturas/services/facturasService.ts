import { planillaFacturasMock } from "@/mocks/facturas.mock";
import { Factura } from "@/types/factura.types";

export const facturasService = {
  getFacturas: (): Factura[] => {
    return planillaFacturasMock;
  },

  updateFactura: async (id: number, file: File): Promise<Partial<Factura>> => {
    // Simular carga y retorno de URL temporal
    await new Promise(resolve => setTimeout(resolve, 1000));
    return {
      estado: "Pagado",
      fileUrl: URL.createObjectURL(file),
      fecha: new Date().toLocaleDateString('es-PE')
    };
  },

  deleteFactura: (id: number): void => {
    console.log(`Factura ${id} eliminada (simulado)`);
  }
};
