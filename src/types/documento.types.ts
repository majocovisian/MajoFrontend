export interface Documento {
  id: string;
  nombre: string;
  supervisorId: string;
  supervisor: string;
  equipoId: string;
  equipo: string;
  area: string;
  fecha: string;
  descripcion: string;
  mes: string;
  foto: string;
  subidoPor: string;
  subidoPorRol: "admin" | "supervisor";
  destinatarios: number;
  destinatariosNombres: string[];
  tipoArchivo: string;
  tamano: string;
  url?: string;
}

export interface SupervisorDoc {
  id: string;
  nombre: string;
  avatar: string;
}

export interface DocumentoUploadInput {
  file: File;
  equipoId: string;
  area: string;
  mes: string;
  descripcion: string;
  subidoPor: string;
  subidoPorRol: "admin" | "supervisor";
}
