import api from "@/lib/api";
import type {
  Conversacion,
  Mensaje,
  CrearMensajeDto,
  CrearConversacionDto,
} from "../types/chat.types";

export const chatService = {
  async crearConversacion(dto: CrearConversacionDto): Promise<Conversacion> {
    return api.post("/chat/conversaciones", dto);
  },

  async obtenerConversaciones(): Promise<Conversacion[]> {
    return api.get("/chat/conversaciones");
  },

  async obtenerMensajes(
    idConversacion: number,
    antesDeId?: number,
    limit = 50,
  ): Promise<Mensaje[]> {
    return api.get(`/chat/conversaciones/${idConversacion}/mensajes`, {
      params: { antesDeId, limit },
    });
  },

  async enviarMensajeRest(dto: CrearMensajeDto): Promise<Mensaje> {
    return api.post("/chat/mensajes", dto);
  },

  async editarGrupo(
    idConversacion: number,
    data: { nombre?: string; url_avatar?: string },
  ): Promise<Conversacion> {
    return api.put(`/chat/grupos/${idConversacion}`, data);
  },

  async agregarMiembrosGrupo(
    idConversacion: number,
    participantes: number[],
  ): Promise<any> {
    return api.post(`/chat/grupos/${idConversacion}/miembros`, {
      participantes,
    });
  },

  async expulsarMiembroGrupo(
    idConversacion: number,
    idMiembro: number,
  ): Promise<any> {
    return api.delete(`/chat/grupos/${idConversacion}/miembros/${idMiembro}`);
  },

  async salirDelGrupo(idConversacion: number): Promise<any> {
    return api.post(`/chat/grupos/${idConversacion}/salir`);
  },

  async eliminarGrupoDefinitivamente(idConversacion: number): Promise<any> {
    return api.delete(`/chat/grupos/${idConversacion}`);
  },

  async otorgarAdminGrupo(
    idConversacion: number,
    idMiembro: number,
    otorgar: boolean,
  ): Promise<any> {
    return api.put(`/chat/grupos/${idConversacion}/admin/${idMiembro}`, {
      valor: otorgar,
    });
  },

  async configurarFijado(
    idConversacion: number,
    fijado: boolean,
  ): Promise<any> {
    return api.put(`/chat/conversaciones/${idConversacion}/fijar`, {
      valor: fijado,
    });
  },

  async configurarNotificaciones(
    idConversacion: number,
    notificaciones_activas: boolean,
  ): Promise<any> {
    return api.put(`/chat/conversaciones/${idConversacion}/notificaciones`, {
      valor: notificaciones_activas,
    });
  },

  async cambiarPermisoChatAdmin(
    idEmpleado: number,
    permitido: boolean,
  ): Promise<any> {
    return api.put(`/chat/admin/permiso/${idEmpleado}`, { valor: permitido });
  },

  async verificarAdmin(): Promise<{ esAdmin: boolean }> {
    return api.get("/chat/admin/verificar");
  },

  async obtenerUsuarios(): Promise<any[]> {
    return api.get("/chat/usuarios");
  },

  async subirArchivo(
    archivo: File,
  ): Promise<{ nombre: string; tipo: string; url: string; size: string }> {
    const formData = new FormData();
    formData.append("archivo", archivo);
    return api.post("/chat/upload", formData);
  },
};
