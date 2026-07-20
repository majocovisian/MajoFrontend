// src/features/equipos/services/equiposService.ts
import api from "@/lib/api"; // Ajusta esta ruta si tu instancia de axios está en otro lugar
import type {
  Equipo,
  GrupoFusionado,
  EquipoFormInput,
  FusionFormInput,
  SupervisorEquipo,
  MiembroEquipoDetalle,
} from "@/types/equipo.types";

/**
 * Helper inteligente para extraer datos.
 * Maneja tanto respuestas directas (Array) como envueltas ({ data: Array })
 * dependiendo de cómo esté configurado tu interceptor de Axios.
 */
const safeExtract = <T>(response: any): T[] => {
  // Caso 1: El interceptor ya desempacó .data y nos devuelve el array directo
  if (Array.isArray(response)) return response as T[];

  // Caso 2: La respuesta viene envuelta en { data: [...] }
  if (response?.data && Array.isArray(response.data))
    return response.data as T[];

  // Fallback seguro para evitar undefined
  console.warn("⚠️ Respuesta inesperada en servicio:", response);
  return [];
};

export const equiposService = {
  // ─── EQUIPOS ÚNICOS ──────────────────────────────────────
  getEquipos: async () => {
    try {
      const res = await api.get<Equipo[]>("/equipos");
      return safeExtract<Equipo>(res);
    } catch (error) {
      console.error("Error getEquipos:", error);
      return [];
    }
  },

  createEquipo: async (data: EquipoFormInput) => {
    const res = await api.post<Equipo>("/equipos", data);
    // Para POST/PUT/DELETE usualmente queremos el objeto completo o el mensaje
    return res?.data || res;
  },

  updateEquipo: async (id: string, data: Partial<EquipoFormInput>) => {
    const res = await api.put<Equipo>(`/equipos/${id}`, data);
    return res?.data || res;
  },

  deleteEquipo: async (id: string) => {
    await api.delete(`/equipos/${id}`);
  },

  // ─── GRUPOS FUSIONADOS ──────────────────────────────────
  getGruposFusionados: async () => {
    try {
      const res = await api.get<GrupoFusionado[]>("/equipos/grupos");
      return safeExtract<GrupoFusionado>(res);
    } catch (error) {
      console.error("Error getGruposFusionados:", error);
      return [];
    }
  },

  fusionarEquipos: async (data: FusionFormInput) => {
    const res = await api.post<GrupoFusionado>("/equipos/fusionar", data);
    return res?.data || res;
  },

  eliminarGrupoFusionado: async (id: string) => {
    await api.delete(`/equipos/grupos/${id}`);
  },

  // ─── DATOS AUXILIARES (CORREGIDOS PARA SELECTS) ─────────
  getSupervisores: async (): Promise<SupervisorEquipo[]> => {
    try {
      const res = await api.get("/equipos/supervisores");
      return safeExtract<SupervisorEquipo>(res);
    } catch (error) {
      console.error("❌ Error fetching supervisores:", error);
      return [];
    }
  },

  getEmpleadosDisponibles: async (): Promise<MiembroEquipoDetalle[]> => {
    try {
      const res = await api.get("/equipos/empleados/disponibles");
      return safeExtract<MiembroEquipoDetalle>(res);
    } catch (error) {
      console.error("❌ Error fetching empleados:", error);
      return [];
    }
  },

  getCampanias: async (): Promise<string[]> => {
    try {
      const res = await api.get("/equipos/campanias");
      return safeExtract<string>(res);
    } catch (error) {
      console.error("❌ Error fetching campanias:", error);
      return [];
    }
  },
};
