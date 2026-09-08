import api from "@/lib/api";
import type {
  CatalogosResponse,
  CodigoRegistroDiario,
  CreateEmpleadoDto,
  Empleado,
  SolicitudRegistroEmpleado,
  UpdateEmpleadoDto,
} from "@/types/empleado.types";

const extract = <T>(res: any): T =>
  res?.data !== undefined ? (res.data as T) : (res as T);

export const empleadosService = {
  getAll: async (): Promise<Empleado[]> => extract(await api.get("/empleados")),
  create: async (data: CreateEmpleadoDto): Promise<Empleado> =>
    extract(await api.post("/empleados", data)),
  update: async (id: number, data: UpdateEmpleadoDto): Promise<Empleado> =>
    extract(await api.put(`/empleados/${id}`, data)),
  softDelete: async (id: number) =>
    extract(await api.delete(`/empleados/${id}`)),
  getCatalogos: async (): Promise<CatalogosResponse> =>
    extract(await api.get("/empleados/catalogos")),
  registrar: async (data: any) =>
    extract(await api.post("/auth/registro", data)),
  getCodigo: async (): Promise<CodigoRegistroDiario> =>
    extract(await api.get("/auth/codigo-registro")),
  generarCodigo: async (): Promise<CodigoRegistroDiario> =>
    extract(await api.post("/auth/codigo-registro/generar")),
  getSolicitudes: async (): Promise<SolicitudRegistroEmpleado[]> =>
    extract(await api.get("/auth/solicitudes")),
  aprobarSolicitud: async (id: number) =>
    extract(await api.post(`/auth/solicitudes/${id}/aprobar`)),
  rechazarSolicitud: async (id: number, motivo?: string) =>
    extract(await api.post(`/auth/solicitudes/${id}/rechazar`, { motivo })),
  borrarSolicitud: async (id: number) =>
    extract(await api.delete(`/auth/solicitudes/${id}`)),
  checkEmail: async (email: string): Promise<{ disponible: boolean }> =>
    extract(await api.get("/auth/check-email", { params: { email } })),
  subirDocumentoHijo: async (formData: FormData) => {
    const res = await api.post("/empleados/hijos/documento", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return res?.data ?? res;
  },
  marcarCreadoPor: async (email: string) =>
    extract(await api.post("/empleados/marcar-creador", { email })),
  reactivar: async (id: number): Promise<Empleado> =>
    extract(await api.post(`/empleados/${id}/reactivar`)),
  obtenerPassword: async (id: number): Promise<{ password: string }> =>
    extract(await api.get(`/empleados/${id}/password`)),
  subirFotoPerfil: async (formData: FormData) => {
    const res = await api.post("/empleados/foto-perfil", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return res?.data ?? res;
  },
};
