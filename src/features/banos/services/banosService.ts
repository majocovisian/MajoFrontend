// src/features/banos/services/banosService.ts
import { api } from "@/lib/axios";
import type {
  Bano,
  ExcesoDiarioResponse,
  CreateBanoDto,
  UpdateBanoDto,
} from "@/types/bano.types";

const extraerBody = <T>(res: any): T => (res?.data ?? res) as T;

export const banosService = {
  // Lista de baños con estado + ocupante
  listar: async (): Promise<Bano[]> => {
    const res = await api.get(`/banos`);
    return extraerBody<Bano[]>(res);
  },

  // Exceso diario del empleado (límite 20 min)
  obtenerExcesoDiario: async (
    idEmpleado: string,
  ): Promise<ExcesoDiarioResponse> => {
    const res = await api.get(`/banos/exceso-diario/${idEmpleado}`);
    return extraerBody<ExcesoDiarioResponse>(res);
  },

  // ✅ CREAR baño (admin, con imagen opcional en multipart)
  crear: async (data: CreateBanoDto, imagen?: File) => {
    const form = new FormData();
    form.append("nombre", data.nombre);
    form.append("piso", data.piso);
    if (data.estado) form.append("estado", data.estado);
    if (imagen) form.append("imagen", imagen);
    const res = await api.post(`/banos`, form);
    return extraerBody(res);
  },

  // ✅ EDITAR baño (admin, también toggle mantenimiento)
  editar: async (id: string, data: UpdateBanoDto, imagen?: File) => {
    const form = new FormData();
    if (data.nombre) form.append("nombre", data.nombre);
    if (data.piso) form.append("piso", data.piso);
    if (data.estado) form.append("estado", data.estado);
    if (imagen) form.append("imagen", imagen);
    const res = await api.put(`/banos/${id}`, form);
    return extraerBody(res);
  },

  // ✅ ELIMINAR baño (admin)
  eliminar: async (id: string) => {
    const res = await api.delete(`/banos/${id}`);
    return extraerBody(res);
  },

  // Fallbacks REST ocupar/liberar (la vía principal es el socket)
  ocupar: async (idBano: string) => {
    const res = await api.post(`/banos/ocupar`, { id_bano: idBano });
    return extraerBody(res);
  },

  liberar: async () => {
    const res = await api.post(`/banos/liberar`);
    return extraerBody(res);
  },

  // Liberación automática (job/cron)
  liberacionAutomatica: async () => {
    const res = await api.post(`/banos/liberacion-automatica`);
    return extraerBody(res);
  },
};
