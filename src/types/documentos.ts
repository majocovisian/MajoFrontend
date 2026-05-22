// src/types/documentos.ts

export interface Documento {
  id: string;
  nombre: string;
  supervisorId: string;
  supervisor: string;
  area: string;
  fecha: string;
  descripcion: string;
  mes: string;
  foto: string;
}

export interface SupervisorDoc {
  id: string;
  nombre: string;
  avatar: string;
}

export interface ReciboHonorarios {
  id: number;
  empleado: string;
  estado: "Subido" | "En Proceso" | "No subido";
  fecha: string;
  fileUrl?: string;
}
