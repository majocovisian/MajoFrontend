export interface Factura {
  id: number;
  empleado: string;
  ruc: string;
  monto: number;
  estado: string;
  fecha: string;
  fileUrl: string | null; 
}
