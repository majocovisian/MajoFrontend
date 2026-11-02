import type { UserRole } from "./auth.types";

export type EstadoTarea =
  | "Pendiente"
  | "En Progreso"
  | "En Revisión"
  | "Devuelta"
  | "Completada"
  | "Cancelada";

export type PrioridadTarea = "Baja" | "Media" | "Alta" | "Crítica";

export type CategoriaTarea =
  | "Operaciones"
  | "RRHH"
  | "Calidad"
  | "Administración"
  | "Soporte"
  | "Comercial";

export interface TareaPersona {
  id: string | number;
  nombre: string;
  rol: UserRole;
  departamento?: string;
  tipoEmpleado?: string | null;
  email?: string;
  urlFotoPerfil?: string | null;
}

export interface TareaEvidencia {
  id: string | number;
  nombre: string;
  tipo: string;
  peso: string;
  url?: string;
  subidoEn: string;
}

export interface TareaActividad {
  id: string | number;
  autor: string;
  rol: UserRole;
  tipo:
    | "creada"
    | "iniciada"
    | "enviada"
    | "aprobada"
    | "devuelta"
    | "comentario"
    | "cancelada";
  mensaje: string;
  fecha: string;
}

export interface Tarea {
  id: string | number;
  titulo: string;
  descripcion?: string;
  categoria?: CategoriaTarea;
  prioridad: PrioridadTarea;
  estado: EstadoTarea;
  progreso: number;
  idCreador?: number;
  idEmpleado?: number;
  asignadoA?: TareaPersona;
  asignadoPor?: TareaPersona;
  supervisor?: TareaPersona;
  fechaCreacion?: string;
  fechaVencimiento?: string;
  entregadoEn?: string;
  aprobadoEn?: string;
  canceladaEn?: string;
  eliminacionEn?: string;
  etiquetas?: string[];
  entregableEsperado?: string;
  comentarioEntrega?: string;
  comentarioRevision?: string;
  evidencias?: TareaEvidencia[];
  actividad?: TareaActividad[];
}

export interface CrearTareaInput {
  titulo: string;
  descripcion?: string;
  categoria?: CategoriaTarea;
  prioridad: PrioridadTarea;
  fechaVencimiento?: string;
  entregableEsperado?: string;
  asignadosIds: (string | number)[];
}

export interface PayloadSocket {
  action: "INSERT" | "UPDATE" | "DELETE";
  tarea: Tarea;
}

export interface PayloadNotificacion {
  tipo: "asignada" | "iniciada" | "entregada" | "aprobada" | "rechazada";
  destinatarioId: string;
  tarea: Tarea;
}
