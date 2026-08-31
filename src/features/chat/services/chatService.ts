import api from "@/lib/api";
import type { ChatContact, ChatMessage } from "@/types/chat.types";

export const BASE_BACKEND =
  process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:3000";

export interface MensajeBackend {
  id: number;
  conversacionId: number;
  remitenteId: number;
  texto: string;
  editado: boolean;
  anulado: boolean;
  fijado: boolean;
  hora: string;
  respuestaA?: number | null;
  adjuntos: {
    id: string;
    name: string;
    type: string;
    url: string;
    size: string;
  }[];
  reacciones?: Record<string, number>;
}

const extract = <T>(res: any): T =>
  res?.data !== undefined ? (res.data as T) : (res as T);

export const chatService = {
  getContacts: async () =>
    extract<{ miId: number; contactos: ChatContact[] }>(
      await api.get("/chat/contactos"),
    ),

  getConversaciones: async () =>
    extract<ChatContact[]>(await api.get("/chat/conversaciones")),

  startConversation: async (userId: number) =>
    extract<{ id: string }>(
      await api.post("/chat/conversaciones/start", { userId }),
    ),

  crearGrupo: async (nombre: string, miembroIds: number[]) =>
    extract<{ id: string }>(
      await api.post("/chat/grupos", { nombre, miembroIds }),
    ),

  getMessages: async (conversacionId: string) =>
    extract<MensajeBackend[]>(
      await api.get(`/chat/conversaciones/${conversacionId}/mensajes`),
    ),

  sendMessage: async (payload: {
    conversacionId: string;
    texto: string;
    adjuntos?: any[];
    id_respuesta_a?: number;
  }) => extract<MensajeBackend>(await api.post("/chat/mensajes", payload)),

  editarMensaje: async (id: number, texto: string) =>
    extract<MensajeBackend>(await api.patch(`/chat/mensajes/${id}`, { texto })),

  anularMensaje: async (id: number) =>
    extract<MensajeBackend>(await api.patch(`/chat/mensajes/${id}/anular`)),

  eliminarMensaje: async (id: number) =>
    extract<{ ok: boolean }>(await api.delete(`/chat/mensajes/${id}`)),

  fijarMensaje: async (id: number) =>
    extract<MensajeBackend>(await api.patch(`/chat/mensajes/${id}/fijar`)),
  
  reaccionarMensaje: async (id: number, emoji: string) =>
    extract<{ accion: string }>(
      await api.post(`/chat/mensajes/${id}/reaccionar`, { emoji }),
    ),

  togglePermisoAdmin: async (empleadoId: string, activo: boolean) =>
    extract<{ ok: boolean; activo: boolean }>(
      await api.post(`/chat/permiso-admin/${empleadoId}`, { activo }),
    ),

  subirAdjuntos: async (files: File[]) => {
    const fd = new FormData();
    files.forEach((f) => fd.append("files", f));
    return extract<{ name: string; url: string; size: string; type: string }[]>(
      await api.post("/chat/adjuntos", fd),
    );
  },
};
