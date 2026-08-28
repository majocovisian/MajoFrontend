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

  getCampanas: (): Promise<Campana[]> => {
    return api.get("/catalogos/campanas");
  },

  eliminarVenta: (idVenta: string): Promise<any> => {
    return api.delete(`/comisiones/${idVenta}`);
  },
};
