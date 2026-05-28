import api from "@/lib/api";
import type { EmpleadoEquipo, Equipo, EquipoFormInput, TableDataBySupervisor } from "@/types/equipo.types";
import { tableDataBySupervisor, mockSupervisores, CAMPANIAS, equiposMock, supervisoresEquipoMock, empleadosEquipoPool } from "@/mocks/equipos.mock";

export const equiposService = {
  // ─── Mock getters (sustituibles por API real) ───────────────────────────
  getMockTableData: (): TableDataBySupervisor => tableDataBySupervisor,
  getMockSupervisores: (): string[] => mockSupervisores,
  getMockCampanias: (): string[] => CAMPANIAS,
  getEquiposSnapshot: (): Equipo[] => equiposMock.map((equipo) => ({ ...equipo, miembros: [...equipo.miembros] })),
  getSupervisoresEquipo: () => supervisoresEquipoMock,
  getEmpleadosPool: () => empleadosEquipoPool,
  buildEquipo: (input: EquipoFormInput): Equipo => {
    const supervisor = supervisoresEquipoMock.find((item) => item.id === input.supervisorId) ?? supervisoresEquipoMock[0];
    return {
      id: `EQ-${Date.now().toString().slice(-4)}`,
      nombre: input.nombre,
      codigo: input.codigo,
      campania: input.campania,
      estado: input.estado,
      supervisor,
      objetivo: input.objetivo,
      descripcion: input.descripcion,
      turno: input.turno,
      ubicacion: input.ubicacion,
      fechaCreacion: new Date().toISOString().slice(0, 10),
      productividad: 0,
      asistencia: 0,
      miembros: empleadosEquipoPool.filter((empleado) => input.miembroIds.includes(empleado.id)),
    };
  },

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
