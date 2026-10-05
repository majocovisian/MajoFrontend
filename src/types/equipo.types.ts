export interface EmpleadoEquipo {
  id: number;
  codigo: string;
  name: string;
  status: "asignar" | "otro_equipo" | "designar";
  puesto: string;
  supervisor: string;
  equipo?: string;
  highlight?: boolean;
}

export type TableDataBySupervisor = Record<string, EmpleadoEquipo[]>;

export interface MergeHistoryEntry {
  from: string;
  to: string;
  empIds: number[];
  empNames: string[];
}

export type EstadoEquipo = "Activo" | "Inactivo";

export interface SupervisorEquipo {
  id: string;
  nombre: string;
  email: string;
  telefono: string;
  avatar: string;
  tipoEmpleado?: string;
  tieneEquipo?: boolean;
}

export interface MiembroEquipoDetalle {
  id: number;
  codigo: string;
  nombre: string;
  puesto: string;
  campania?: string;
  tipoEmpleado?: string;
  estado: "Activo" | "Inactivo" | "Ausente" | "Capacitación";
  productividad: number;
  fechaRegistro: string;
  avatar?: string;
  equipoActual?: string | null;
}

export interface Equipo {
  id: string;
  nombre: string;
  codigo: string;
  campania?: string;
  estado: EstadoEquipo;
  supervisor: SupervisorEquipo;
  objetivo: string;
  descripcion: string;
  turno: string;
  ubicacion: string;
  fechaCreacion: string;
  productividad: number;
  asistencia: number;
  miembros: MiembroEquipoDetalle[];
}

export interface EquipoFormInput {
  nombre: string;
  estado: EstadoEquipo;
  supervisorId: string;
  objetivo: string;
  descripcion: string;
  turno: string;
  ubicacion: string;
  miembroIds: number[];
}

export interface EquipoFusionadoOriginal {
  equipoId: string;
  equipoNombre: string;
  supervisorId: string;
  supervisorAvatar?: string;
  supervisorNombre: string;
  empleadosIds: number[];
}

export interface GrupoFusionado {
  id: string;
  nombre: string;
  supervisoresIds: string[];
  equiposOriginales: EquipoFusionadoOriginal[];
  empleadosIds: number[];
  fechaFusion: string;
}

export interface FusionFormInput {
  nombre: string;
  equipoIds: string[];
}
