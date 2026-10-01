export interface EmpleadoHijo {
  id: number;
  nombre: string;
  edad: string;
  dni: string;
}

export interface Empleado {
  id: number;
  name: string;
  apellidos?: string;
  type: string;
  role: string;
  equipoId?: string;
  equipoNombre?: string;
  supervisorId?: number;
  status: "Activo" | "Inactivo" | "Pendiente";
  horario?: string;
  photo?: string;
  fechaIngreso?: string;
  origenRegistro: "admin" | "auto_registro";
  usuarioRed?: string;
  dni?: string;
  tipoDocumento?: string;
  fechaNacimiento?: string;
  email?: string;
  emailPersonal?: string;
  telefono?: string;
  direccion?: string;
  pais?: string;
  ciudad?: string;
  nacionalidad?: string;
  distrito?: string;
  banco?: string;
  cci?: string;
  relacionLaboral?: string;
  institucion?: string;
  carrera?: string;
  ciclo?: string;
  practicaInicio?: string;
  practicaFin?: string;
  hijos?: EmpleadoHijo[];
}

export interface CreateEmpleadoDto extends Omit<Empleado, "id"> {
  password?: string;
  confirmPassword?: string;
}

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
  horarioSolicitado: string;
  fechaSolicitud: string;
  /** ISO real (UTC) de aprobación/rechazo; null si sigue pendiente */
  fechaRespuesta?: string | null;
  estado: EstadoSolicitudRegistro;
  observacion?: string;
}

export interface CatalogoItem {
  id: string;
  nombre: string;
  activo: boolean;
}
export interface CatalogosResponse {
  cargos: (CatalogoItem & { modalidad: string })[];
  institutos: (CatalogoItem & { tipo: string })[];
  carreras: (CatalogoItem & { id_instituto: string })[];
  ciclos: CatalogoItem[];
  horarios: CatalogoItem[];
  paises: CatalogoItem[];
  ciudades: CatalogoItem[];
  bancos: CatalogoItem[];
  docs: CatalogoItem[];
  "tipo-empleado": CatalogoItem[];
  "banco": CatalogoItem[];
  "nacionalidad": CatalogoItem[];
}
