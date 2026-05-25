import api from "@/lib/api";
import type { EmpleadoEquipo, TableDataBySupervisor } from "@/types/equipo.types";
import { tableDataBySupervisor, mockSupervisores, CAMPANIAS } from "@/mocks/equipos.mock";

export const equiposService = {
  // ─── Mock getters (sustituibles por API real) ───────────────────────────
  getMockTableData: (): TableDataBySupervisor => tableDataBySupervisor,
  getMockSupervisores: (): string[] => mockSupervisores,
  getMockCampanias: (): string[] => CAMPANIAS,

  // ─── API real ────────────────────────────────────────────────────────────
  getAll: () => api.get<EmpleadoEquipo[]>("/equipos"),
  getById: (id: number) => api.get<EmpleadoEquipo>(`/equipos/${id}`),
  create: (data: Partial<EmpleadoEquipo>) => api.post<EmpleadoEquipo>("/equipos", data),
  update: (id: number, data: Partial<EmpleadoEquipo>) =>
    api.put<EmpleadoEquipo>(`/equipos/${id}`, data),
  delete: (id: number) => api.delete(`/equipos/${id}`),
  addMember: (equipoId: number, empleadoId: number) =>
    api.post(`/equipos/${equipoId}/miembros`, { empleadoId }),
  removeMember: (equipoId: number, empleadoId: number) =>
    api.delete(`/equipos/${equipoId}/miembros/${empleadoId}`),
};
