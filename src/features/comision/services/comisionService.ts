import { ventasMock, asesoresResumenMock } from "@/mocks/comision.mock";
import { Venta, AsesorResumen, MetricasComision } from "@/types/comision.types";
import type { UserRole } from "@/types/auth.types";

function getVentasByRole(role: UserRole | undefined, userId?: number) {
  if (role === "supervisor" && typeof userId === "number") {
    return ventasMock.filter((sale) => sale.supervisorId === userId);
  }

  if (role === "empleado" && typeof userId === "number") {
    return ventasMock.filter((sale) => sale.empleadoId === userId);
  }

  return ventasMock;
}

function getAsesoresByRole(role: UserRole | undefined, userId?: number) {
  if (role === "supervisor" && typeof userId === "number") {
    const uniqueIds = new Set(
      ventasMock
        .filter((sale) => sale.supervisorId === userId)
        .map((sale) => sale.empleadoId)
    );
    return asesoresResumenMock.filter((asesor) => uniqueIds.has(asesor.id));
  }

  return asesoresResumenMock;
}

export const comisionService = {
  getVentas: (role?: UserRole, userId?: number): Venta[] => {
    return getVentasByRole(role, userId);
  },

  getAsesores: (role?: UserRole, userId?: number): AsesorResumen[] => {
    return getAsesoresByRole(role, userId);
  },

  getVentasByAsesor: (asesorId: number, role?: UserRole, userId?: number): Venta[] => {
    const ventas = getVentasByRole(role, userId);
    return ventas.filter((sale) => sale.empleadoId === asesorId);
  },

  getMetricasGlobales: (role?: UserRole, userId?: number): MetricasComision => {
    const ventas = getVentasByRole(role, userId);
    const total = ventas.length;
    const firmadas = ventas.filter((s) => s.estado === "FIRMADO").length;
    const cierres = ventas.filter((s) => s.estado === "CIERRE COMPLETO").length;
    const canceladas = ventas.filter((s) => s.estado === "CANCELADA").length;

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