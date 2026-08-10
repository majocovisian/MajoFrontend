// src/features/banos/services/banosService.ts
import api from "@/lib/api";
import type { Bano, UpdateBanoDto } from "@/types/bano.types";

const safeExtractArray = <T>(response: any): T[] => {
  if (Array.isArray(response)) return response as T[];
  if (response?.data && Array.isArray(response.data))
    return response.data as T[];
  return [] as T[];
};

const safeExtractSingle = <T>(response: any): T => {
  if (response?.data) return response.data as T;
  return response as T;
};

export const banosService = {
  getBanos: async () => {
    const res = await api.get("/banos");
    return safeExtractArray<Bano>(res);
  },
  ocuparBano: async (id: string, empleadoId: string) => {
    const res = await api.post(`/banos/${id}/ocupar`, { empleadoId });
    return safeExtractSingle(res);
  },
  liberarBano: async (id: string, empleadoId?: string) => {
    const body = empleadoId ? { empleadoId } : {}; // Enviar vacío si es admin
    const res = await api.post(`/banos/${id}/liberar`, body);
    return safeExtractSingle(res);
  },
  mantenimientoBano: async (id: string) => {
    const res = await api.post(`/banos/${id}/mantenimiento`);
    return safeExtractSingle(res);
  },
  crearBano: async (data: FormData): Promise<Bano> => {
    const res = await api.post<Bano>("/banos", data);
    return safeExtractSingle<Bano>(res);
  },
  actualizarBano: async (id: string, data: UpdateBanoDto) => {
    const res = await api.put<Bano>(`/banos/${id}`, data);
    return safeExtractSingle<Bano>(res);
  },
  eliminarBano: async (id: string): Promise<{ success: boolean }> => {
    const res = await api.delete(`/banos/${id}`);
    return safeExtractSingle(res);
  },
};
