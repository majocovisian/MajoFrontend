export interface Empleado {
  id: number;
  name: string;
  type: string;
  role: string;
  area: string;
  status: "Activo" | "Inactivo";
  horario: string;
  photo: string;
}

export type CreateEmpleadoDto = Omit<Empleado, "id">;
export type UpdateEmpleadoDto = Partial<CreateEmpleadoDto>;
