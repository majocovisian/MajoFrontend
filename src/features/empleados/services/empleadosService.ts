import api from "@/lib/api";
import type { Empleado, CreateEmpleadoDto, UpdateEmpleadoDto } from "@/types/empleado.types";
import { initialEmployeesData, initialCalendarDays, registroDiarioMock, solicitudesRegistroMock } from "@/mocks/empleados.mock";

export const empleadosService = {
  getMockEmployees: () => initialEmployeesData,
  getMockCalendarDays: () => initialCalendarDays,
  getMockRegistrationCode: () => registroDiarioMock,
  getMockRegistrationRequests: () => solicitudesRegistroMock,
  buildDailyRegistrationCode: (generatedBy = "Administrador") => {
    const now = new Date();
    const day = String(now.getDate()).padStart(2, "0");
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const year = String(now.getFullYear()).slice(-2);

    return {
      codigo: `MAJO-${day}${month}${year}`,
      fecha: now.toISOString().slice(0, 10),
      generadoPor: generatedBy,
      usos: 0,
      limiteUsos: 25,
      expiraEn: `${now.toISOString().slice(0, 10)} 23:59`,
      activo: true,
    };
  },

  getAll: () => api.get<Empleado[]>("/empleados"),

  getById: (id: number) => api.get<Empleado>(`/empleados/${id}`),

  create: (data: CreateEmpleadoDto) => api.post<Empleado>("/empleados", data),

  update: (id: number, data: UpdateEmpleadoDto) =>
    api.put<Empleado>(`/empleados/${id}`, data),

  softDelete: (id: number) => api.delete(`/empleados/${id}`),

  restore: (id: number) => api.patch(`/empleados/${id}/restore`),
};
