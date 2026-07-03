export interface Empleado {
  id: number;
  name: string;
  apellidos?: string;
  type: string;
  role: string;
  password?: string;
  area: string;
  equipoId?: string;
  equipoNombre?: string;
  supervisorId?: number;
  status: "Activo" | "Inactivo";
  horario: string;
  photo: string;
  codigoEmpleado?: string;
  fechaIngreso?: string;
  origenRegistro?: "admin" | "auto_registro";
  usuarioRed?: string;
  dni?: string;
  tipoDocumento?: "DNI" | "Carnet Extranjería" | "Pasaporte";
  fechaNacimiento?: string;
  emailPersonal?: string;
  email?: string;
  telefono?: string;
  direccion?: string;
  pais?: string;
  ciudad?: string;
  banco?: string;
  cci?: string;
  institucion?: string;
  universidad?: string;
  ciclo?: string;
  carrera?: string;
  practicaInicio?: string;
  relacionLaboral?: "regular" | "practicante";
  hijos?: Array<{ id: number; nombre: string; edad: string; dni: string }>;
}

export type CreateEmpleadoDto = Omit<Empleado, "id">;
export type UpdateEmpleadoDto = Partial<CreateEmpleadoDto>;

export interface CodigoRegistroDiario {
  codigo: string;
  fecha: string;
  generadoPor: string;
  usos: number;
  limiteUsos: number;
  expiraEn: string;
  activo: boolean;
}

export type EstadoSolicitudRegistro = "Pendiente" | "Aprobado" | "Rechazado";

export interface SolicitudRegistroEmpleado {
  id: number;
  codigoUsado: string;
  nombres: string;
  apellidos: string;
  email: string;
  telefono: string;
  dni: string;
  cargoSolicitado: string;
  areaSolicitada: string;
  horarioSolicitado: string;
  fechaSolicitud: string;
  estado: EstadoSolicitudRegistro;
  observacion?: string;
}
