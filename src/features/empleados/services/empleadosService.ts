import api from "@/lib/api";
import type { Empleado, CreateEmpleadoDto, UpdateEmpleadoDto } from "@/types/empleado.types";
import { initialEmployeesData, initialCalendarDays } from "@/mocks/empleados.mock";

export const empleadosService = {
  getMockEmployees: () => initialEmployeesData,
  getMockCalendarDays: () => initialCalendarDays,

  getAll: () => api.get<Empleado[]>("/empleados"),

  getById: (id: number) => api.get<Empleado>(`/empleados/${id}`),

  create: (data: CreateEmpleadoDto) => api.post<Empleado>("/empleados", data),

  update: (id: number, data: UpdateEmpleadoDto) =>
    api.put<Empleado>(`/empleados/${id}`, data),

  softDelete: (id: number) => api.delete(`/empleados/${id}`),

  restore: (id: number) => api.patch(`/empleados/${id}/restore`),
};
