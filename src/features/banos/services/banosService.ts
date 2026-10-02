import { api } from "@/lib/axios";
import type {
  Bano,
  ExcesoDiarioResponse,
  CreateBanoDto,
  UpdateBanoDto,
  HistorialBanoItem,
} from "@/types/bano.types";

const extraerBody = <T>(res: any): T => (res?.data ?? res) as T;

export const banosService = {
  listar: async (): Promise<Bano[]> => {
    const res = await api.get(`/banos`);
    return extraerBody<Bano[]>(res);
  },

  obtenerExcesoDiario: async (
    idEmpleado: string,
  ): Promise<ExcesoDiarioResponse> => {
    const res = await api.get(`/banos/exceso-diario/${idEmpleado}`);
    return extraerBody<ExcesoDiarioResponse>(res);
  },

  crear: async (data: CreateBanoDto, imagen?: File) => {
    const form = new FormData();
    form.append("nombre", data.nombre);
    form.append("piso", data.piso);
    if (data.estado) form.append("estado", data.estado);
    if (imagen) form.append("imagen", imagen);
    const res = await api.post(`/banos`, form);
    return extraerBody(res);
  },

  editar: async (id: string, data: UpdateBanoDto, imagen?: File) => {
    const form = new FormData();
    if (data.nombre) form.append("nombre", data.nombre);
    if (data.piso) form.append("piso", data.piso);
    if (data.estado) form.append("estado", data.estado);
    if (data.eliminar_imagen) form.append("eliminar_imagen", "true");
    if (imagen) form.append("imagen", imagen);
    const res = await api.put(`/banos/${id}`, form);
    return extraerBody(res);
  },

  eliminar: async (id: string) => {
    const res = await api.delete(`/banos/${id}`);
    return extraerBody(res);
  },

  reactivar: async (id: string) => {
    const res = await api.patch(`/banos/${id}/reactivar`);
    return extraerBody(res);
  },

  ocupar: async (idBano: string) => {
    const res = await api.post(`/banos/ocupar`, { id_bano: idBano });
    return extraerBody(res);
  },

  /** Empleado libera SU PROPIO baño (usa el JWT para identificarlo). */
  liberar: async () => {
    const res = await api.post(`/banos/liberar`);
    return extraerBody(res);
  },

  /** Admin/Supervisor libera el baño de OTRO empleado por id. */
  liberarPorAdmin: async (idBano: string, idEmpleado: string) => {
    const res = await api.post(`/banos/${idBano}/liberar`, {
      userId: idEmpleado,
    });
    return extraerBody(res);
  },

  liberacionAutomatica: async () => {
    const res = await api.post(`/banos/liberacion-automatica`);
    return extraerBody(res);
  },

  /** Historial de uso de baños del día de HOY (solo hoy). Admin/Supervisor. */
  historialHoy: async (): Promise<HistorialBanoItem[]> => {
    const res = await api.get(`/banos/historial-hoy`);
    return extraerBody<HistorialBanoItem[]>(res);
  },
};
