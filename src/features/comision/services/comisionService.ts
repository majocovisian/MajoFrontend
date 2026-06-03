import { ventasMock, asesoresResumenMock } from "@/mocks/comision.mock";
import { Venta, AsesorResumen, MetricasComision } from "@/types/comision.types";

export const comisionService = {
  getVentas: (): Venta[] => {
    return ventasMock;
  },

  getAsesores: (): AsesorResumen[] => {
    return asesoresResumenMock;
  },

  getVentasByAsesor: (asesorId: number): Venta[] => {
    return ventasMock.filter(s => s.empleadoId === asesorId);
  },

  getMetricasGlobales: (): MetricasComision => {
    const total = ventasMock.length;
    const firmadas = ventasMock.filter(s => s.estado === "FIRMADO").length;
    const cierres = ventasMock.filter(s => s.estado === "CIERRE COMPLETO").length;
    // CORREGIDO: "Cancelada" -> "CANCELADA"
    const canceladas = ventasMock.filter(s => s.estado === "CANCELADA").length;

    return {
      ventasTotales: total,
      ventasFirmadas: firmadas,
      cierresCompletos: cierres,
      canceladas: canceladas,
    };
  },

  saveVenta: async (venta: Partial<Venta>): Promise<{ success: boolean; data?: Venta }> => {
    console.log("Servicio: Guardando venta", venta);
    return { success: true };
  }
};