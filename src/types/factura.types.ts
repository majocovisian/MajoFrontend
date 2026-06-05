export interface Factura {
  id: number;
  trabajadorId: string;
  empleado: string;
  rol: "Empleado" | "Practicante" | "Supervisor";
  area: string;
  ruc: string;
  monto: number;
  estado: "Subida" | "Pendiente" | "Reemplazada";
  fecha: string;
  periodo: string;
  mes: string;
  subidoPor: string;
  fileName?: string;
  fileUrl: string | null;
  fileType?: string;
  fileSize?: string;
  reemplazadaPorAdmin?: boolean;
}
