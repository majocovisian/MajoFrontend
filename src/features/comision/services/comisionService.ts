import { api } from "@/lib/axios";
import type {
  MisVentasResponse,
  EquipoResponse,
  AsesorVentasResponse,
  TodasVentasResponse,
  Campana,
  EstadoVentaBackend,
} from "@/types/comision.types";

interface CrearVentaPayload {
  dni_cliente: string;
  nombre_cliente: string;
  id_campana?: number | null;
  estado?: EstadoVentaBackend;
}

interface ActualizarVentaPayload {
  dni_cliente?: string;
  nombre_cliente?: string;
  id_campana?: number | null;
  estado?: EstadoVentaBackend;
}

// ✅ Tolerante: funciona con response completa de Axios o ya desempaquetada
const unwrap = (res: any) =>
  res && typeof res === "object" && "status" in res && "data" in res
    ? res.data
    : res;

// ✅✅ Cache de campañas (5 min): la modal y las vistas NO repiten el GET
// cada vez que se abren → menos requests al VPS
let campanasCache: { data: Campana[]; exp: number } | null = null;

export const comisionService = {
  getMisVentas: (): Promise<MisVentasResponse> => {
    return api.get("/comisiones/mis-ventas");
  },

  crearVenta: (data: CrearVentaPayload): Promise<any> => {
    return api.post("/comisiones/mis-ventas", data);
  },

  getVentasEquipo: (): Promise<EquipoResponse> => {
    return api.get("/comisiones/equipo");
  },

  getVentasAsesorEquipo: (idAsesor: string): Promise<AsesorVentasResponse> => {
    return api.get(`/comisiones/equipo/asesor/${idAsesor}`);
  },

  crearVentaParaAsesor: (
    idAsesor: string,
    data: CrearVentaPayload,
  ): Promise<any> => {
    return api.post(`/comisiones/equipo/asesor/${idAsesor}`, data);
  },

  getVentasTodas: (): Promise<TodasVentasResponse> => {
    return api.get("/comisiones/todas");
  },

  getVentasAsesorAdmin: (idAsesor: string): Promise<AsesorVentasResponse> => {
    return api.get(`/comisiones/asesor/${idAsesor}`);
  },

  crearVentaParaCualquierAsesor: (
    idAsesor: string,
    data: CrearVentaPayload,
  ): Promise<any> => {
    return api.post(`/comisiones/asesor/${idAsesor}`, data);
  },

  actualizarVenta: (
    idVenta: string,
    data: ActualizarVentaPayload,
  ): Promise<any> => {
    return api.put(`/comisiones/${idVenta}`, data);
  },

  // ✅✅ Con cache: 1 request cada 5 min, no 1 por cada apertura de modal/vista
  getCampanas: async (): Promise<Campana[]> => {
    const now = Date.now();
    if (campanasCache && campanasCache.exp > now) return campanasCache.data;
    const res = unwrap(await api.get("/catalogos/campanas"));
    const data = Array.isArray(res) ? res : [];
    campanasCache = { data, exp: now + 5 * 60 * 1000 };
    return data;
  },

  eliminarVenta: (idVenta: string): Promise<any> => {
    return api.delete(`/comisiones/${idVenta}`);
  },
};