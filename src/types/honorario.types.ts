export interface ReciboHonorarios {
  id: number;
  empleadoId: string;
  empleado: string;
  rol: "Empleado" | "Practicante" | "Supervisor";
  area: string;
  estado: "Subido" | "No subido" | "Reemplazado";
  fecha: string;
  mes: string;
  periodo: string;
  subidoPor?: string;
  fileName?: string;
  fileUrl?: string;
  fileType?: string;
  fileSize?: string;
  reemplazadoPorAdmin?: boolean;
}
