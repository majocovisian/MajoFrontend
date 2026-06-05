export type EstadoVenta =
  | "ACTIVA"        
  | "FIRMADO"
  | "CIERRE COMPLETO"
  | "CANCELADA";      

export interface Venta {
  id: number;
  empleadoId: number;
  supervisorId: number;
  dniCliente: string;
  nombreCliente: string;
  campana: string;
  operadorDonante: string;
  operadorContrata: string;
  estado: EstadoVenta;
  fechaVenta: string;
  montoComision?: number;
}

export interface MetricasComision {
  ventasTotales: number;
  ventasFirmadas: number;
  cierresCompletos: number;
  canceladas: number;
}

export interface AsesorResumen {
  id: number;
  nombre: string;
  campana: string;
  estado: string;
  fecha: string;
}