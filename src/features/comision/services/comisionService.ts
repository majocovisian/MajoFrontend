import { api } from "@/lib/axios";
import type {
  MisVentasResponse,
  EquipoResponse,
  AsesorVentasResponse,
  TodasVentasResponse,
  Campana,
  EstadoVentaBackend,
} from "@/types/comision.types";

// Payload para crear una nueva venta desde el formulario.
interface CrearVentaPayload {
  dni_cliente: string;
  nombre_cliente: string;
  id_campana?: number | null;
  estado?: EstadoVentaBackend;
}

// Payload para editar una venta existente.
interface ActualizarVentaPayload {
  dni_cliente?: string;
  nombre_cliente?: string;
  id_campana?: number | null;
  estado?: EstadoVentaBackend;
}

// Servicio que centraliza todas las llamadas a la API de comisiones.
export const comisionService = {
  // Empleado: obtiene sus propias ventas y métricas personales.
  getMisVentas: (): Promise<MisVentasResponse> => {
    return api.get("/api/comisiones/mis-ventas");
  },

  // Empleado: crea una nueva venta con su propio id_empleado.
  crearVenta: (data: CrearVentaPayload): Promise<any> => {
    return api.post("/api/comisiones/mis-ventas", data);
  },

  // Supervisor: obtiene el listado de asesores de su equipo y métricas.
  getVentasEquipo: (): Promise<EquipoResponse> => {
    return api.get("/api/comisiones/equipo");
  },

  // Supervisor: obtiene las ventas de un asesor específico de su equipo.
  getVentasAsesorEquipo: (idAsesor: string): Promise<AsesorVentasResponse> => {
    return api.get(`/api/comisiones/equipo/asesor/${idAsesor}`);
  },

  // Supervisor: crea una venta PARA un asesor de su equipo.
  crearVentaParaAsesor: (
    idAsesor: string,
    data: CrearVentaPayload,
  ): Promise<any> => {
    return api.post(`/api/comisiones/equipo/asesor/${idAsesor}`, data);
  },

  // Admin: obtiene el listado de todos los asesores y métricas globales.
  getVentasTodas: (): Promise<TodasVentasResponse> => {
    return api.get("/api/comisiones/todas");
  },

  // Admin: obtiene las ventas de cualquier asesor sin restricción de equipo.
  getVentasAsesorAdmin: (idAsesor: string): Promise<AsesorVentasResponse> => {
    return api.get(`/api/comisiones/asesor/${idAsesor}`);
  },

  // Admin: crea una venta PARA cualquier asesor.
  crearVentaParaCualquierAsesor: (
    idAsesor: string,
    data: CrearVentaPayload,
  ): Promise<any> => {
    return api.post(`/api/comisiones/asesor/${idAsesor}`, data);
  },

  // Supervisor/Admin: edita una venta existente por su ID.
  actualizarVenta: (
    idVenta: string,
    data: ActualizarVentaPayload,
  ): Promise<any> => {
    return api.put(`/api/comisiones/${idVenta}`, data);
  },

  // Obtiene la lista de campañas activas para el select del formulario.
  getCampanas: (): Promise<Campana[]> => {
    return api.get("/api/campanas");
  },

  // Admin: elimina una venta permanentemente de la base de datos.
  eliminarVenta: (idVenta: string): Promise<any> => {
    return api.delete(`/api/comisiones/${idVenta}`);
  },
};
