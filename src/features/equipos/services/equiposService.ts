import api from "@/lib/api";
import type {
  Equipo,
  GrupoFusionado,
  EquipoFormInput,
  FusionFormInput,
  SupervisorEquipo,
  MiembroEquipoDetalle,
} from "@/types/equipo.types";

const safeExtract = <T>(response: any): T[] => {
  if (Array.isArray(response)) return response as T[];
  if (response?.data && Array.isArray(response.data))
    return response.data as T[];
  return [];
};

export const equiposService = {
  getEquipos: async (): Promise<Equipo[]> => {
    try {
      const res = await api.get("/equipos");
      return safeExtract<Equipo>(res);
    } catch (error) {
      console.error("Error getEquipos:", error);
      return [];
    }
  },

  getEquipo: async (id: string): Promise<Equipo> => {
    const res = await api.get(`/equipos/${id}`);
    return (res as any)?.data || res;
  },

  createEquipo: async (data: EquipoFormInput): Promise<Equipo> => {
    const res = await api.post("/equipos", data);
    return (res as any)?.data || res;
  },

  updateEquipo: async (
    id: string,
    data: Partial<EquipoFormInput>,
  ): Promise<Equipo> => {
    const res = await api.put(`/equipos/${id}`, data);
    return (res as any)?.data || res;
  },

  deleteEquipo: async (id: string): Promise<void> => {
    await api.delete(`/equipos/${id}`);
  },

  getGruposFusionados: async (): Promise<GrupoFusionado[]> => {
    try {
      const res = await api.get("/equipos/grupos");
      return safeExtract<GrupoFusionado>(res);
    } catch (error) {
      console.error("Error getGruposFusionados:", error);
      return [];
    }
  },

  fusionarEquipos: async (data: FusionFormInput): Promise<GrupoFusionado> => {
    const res = await api.post("/equipos/fusionar", data);
    return (res as any)?.data || res;
  },

  editarGrupoFusionado: async (
    id: string,
    data: {
      nombre?: string;
      agregarEquipos?: { equipoId: string; supervisorId: string }[];
      quitarEquipos?: string[];
    },
  ): Promise<GrupoFusionado> => {
    const res = await api.patch(`/equipos/grupos/${id}`, data);
    return (res as any)?.data || res;
  },

  eliminarEquipoDelGrupo: async (
    grupoId: string,
    equipoId: string,
  ): Promise<void> => {
    await api.delete(`/equipos/grupos/${grupoId}/equipos/${equipoId}`);
  },

  eliminarGrupoFusionado: async (id: string): Promise<void> => {
    await api.delete(`/equipos/grupos/${id}`);
  },

  getSupervisores: async (): Promise<SupervisorEquipo[]> => {
    try {
      const res = await api.get("/equipos/supervisores");
      return safeExtract<SupervisorEquipo>(res);
    } catch (error) {
      console.error("Error fetching supervisores:", error);
      return [];
    }
  },

  getEmpleadosDisponibles: async (): Promise<MiembroEquipoDetalle[]> => {
    try {
      const res = await api.get("/equipos/empleados/disponibles");
      return safeExtract<MiembroEquipoDetalle>(res);
    } catch (error) {
      console.error("Error fetching empleados:", error);
      return [];
    }
  },
};
