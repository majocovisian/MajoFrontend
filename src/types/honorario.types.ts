export interface ReciboHonorarios {
  id: number;
  empleado: string;
  estado: "Subido" | "En Proceso" | "No subido";
  fecha: string;
  fileUrl?: string;
}
