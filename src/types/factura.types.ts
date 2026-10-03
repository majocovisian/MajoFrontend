export interface Factura {
  id: number;
  clave: string;
  trabajadorId: number;
  empleado: string;
  photo?: string | null;
  rol: "Empleado" | "Practicante" | "Supervisor";
  area: string;
  ruc: string;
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