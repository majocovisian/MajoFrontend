export interface Empleado {
  id: number;
  name: string;
  type: string;
  role: string;
  area: string;
  status: "Activo" | "Inactivo";
  horario: string;
  photo: string;
  usuarioRed?: string;
  email?: string;
  telefono?: string;
  direccion?: string;
  pais?: string;
  ciudad?: string;
  banco?: string;
  cci?: string;
  institucion?: string;
  carrera?: string;
  practicaInicio?: string;
  hijos?: Array<{ id: number; nombre: string; edad: string; dni: string }>;
}

export type CreateEmpleadoDto = Omit<Empleado, "id">;
export type UpdateEmpleadoDto = Partial<CreateEmpleadoDto>;
