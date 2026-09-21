"use client";

import { useState, useCallback, useEffect } from "react";
import { useChat } from "../hooks/useChat";
import { useSession } from "@/features/auth/hooks/useSession";
import { chatService } from "../services/chat.service";
import { ChatSidebar } from "./ChatSidebar";
import { ChatWindow } from "./ChatWindow";
import {
  DeleteConfirmModal,
  NewChatModal,
  NewGroupModal,
  GroupSettingsModal,
  AdminPermissionsModal,
  ReenviarMensajeModal,
  EliminarGrupoModal,
} from "./modals";
import type { Adjunto, Mensaje } from "../types/chat.types";
import { esRolAdminOSupervisor } from "../utils/rolOrder";

export function ChatContainer() {
  const chat = useChat();
  const { getRole } = useSession();
  const rol = getRole();

  const esAdminGlobal = chat.esAdmin || esRolAdminOSupervisor(rol);

  const tienePermisoAdmin = chat.tienePermisoAdmin;

  const [modalEliminar, setModalEliminar] = useState(false);
  const [modalNuevoChat, setModalNuevoChat] = useState(false);
  const [modalNuevoGrupo, setModalNuevoGrupo] = useState(false);
  const [modalConfigGrupo, setModalConfigGrupo] = useState(false);
  const [modalEliminarGrupo, setModalEliminarGrupo] = useState(false);
  const [modalPermisosAdmin, setModalPermisosAdmin] = useState(false);
  const [mensajeAReenviar, setMensajeAReenviar] = useState<Mensaje | null>(
    null,
  );

  const [imagenPreview, setImagenPreview] = useState<string | null>(null);
  const [archivoPreview, setArchivoPreview] = useState<Adjunto | null>(null);
  const [grabandoAudio, setGrabandoAudio] = useState(false);

  const [usuarios, setUsuarios] = useState<any[]>([]);

  const cargarUsuarios = useCallback(async () => {
    try {
      const data = await chatService.obtenerUsuarios();
      setUsuarios(data);
    } catch (error) {
      console.error("Error cargando usuarios:", error);
    }
  }, []);

  useEffect(() => {
    if (
      modalNuevoChat ||
      modalNuevoGrupo ||
      modalPermisosAdmin ||
      modalConfigGrupo
    ) {
      cargarUsuarios();
    }
  }, [
    modalNuevoChat,
    modalNuevoGrupo,
    modalPermisosAdmin,
    modalConfigGrupo,
    cargarUsuarios,
  ]);

  const esConversacionConAdmin =
    !esAdminGlobal && !!chat.conversacionActiva?.tiene_admin_en_chat;
  // Puede GESTIONAR este grupo (creador o admin promovido) - no "es
  // participante", eso lo calcula el backend en cada conversación.
  const esAdminDeGrupoActivo = !!chat.conversacionActiva?.es_admin_grupo;
  // Solo quien CREÓ el grupo: único que otorga/quita admin y borra el grupo.
  const esCreadorDeGrupoActivo = !!chat.conversacionActiva?.es_creador_grupo;

  const handleEliminarConfirmar = useCallback(
    (paraTodos: boolean) => {
      if (chat.conversacionActiva) {
        chat.eliminarConversacion(chat.conversacionActiva.id, paraTodos);
      }
      setModalEliminar(false);
    },
    [chat],
  );

  const handleCrearChat = useCallback(
    async (participantes: number[]) => {
      try {
        const conv = await chat.crearConversacion({
          tipo: "directo",
          participantes,
        });
        if (conv) {
          setModalNuevoChat(false);
          chat.seleccionarConversacion(conv);
        }
      } catch (error) {
        console.error("Error creando conversación:", error);
      }
    },
    [chat],
  );

  const handleCrearGrupo = useCallback(
    async (participantes: number[], nombre?: string, url_avatar?: string) => {
      try {
        const conv = await chat.crearConversacion({
          tipo: "grupo",
          nombre,
          participantes,
          url_avatar,
        });
        if (conv) {
          setModalNuevoGrupo(false);
          chat.seleccionarConversacion(conv);
        }
      } catch (error) {
        console.error("Error creando grupo:", error);
        throw error;
      }
    },
    [chat],
  );

  const handleToggleFijar = useCallback(
    (idConversacion: number, fijado: boolean) => {
      chat.toggleFijarChat(idConversacion, fijado);
    },
    [chat],
  );

  const handleToggleNotificaciones = useCallback(
    (idConversacion: number, activas: boolean) => {
      chat.toggleNotificacionesChat(idConversacion, activas);
    },
    [chat],
  );

  const handleEditarGrupo = useCallback(
    async (data: { nombre?: string; url_avatar?: string }) => {
      if (!chat.conversacionActiva) return;
      try {
        await chat.editarGrupo(chat.conversacionActiva.id, data);
        setModalConfigGrupo(false);
      } catch (error: any) {
        console.error("Error editando grupo:", error);
        alert(
          error?.response?.data?.message ||
            error?.message ||
            "No se pudo guardar el grupo. Inténtalo de nuevo.",
        );
      }
    },
    [chat],
  );

  const handleAgregarMiembros = useCallback(
    async (nuevosIds: number[]) => {
      if (!chat.conversacionActiva) return;
      try {
        await chat.agregarMiembrosGrupo(chat.conversacionActiva.id, nuevosIds);
      } catch (error: any) {
        console.error("Error agregando miembros:", error);
        // ✅ Antes esto fallaba en silencio (solo console.error) - si el
        // backend rechazaba el pedido (ej. 403 por permisos) no pasaba nada
        // visible en pantalla y parecía que "no se guardaba".
        alert(
          error?.response?.data?.message ||
            error?.message ||
            "No se pudo agregar al miembro. Inténtalo de nuevo.",
        );
      }
    },
    [chat],
  );

  const handleExpulsarMiembro = useCallback(
    async (idMiembro: number) => {
      if (!chat.conversacionActiva) return;
      try {
        await chat.expulsarMiembroGrupo(chat.conversacionActiva.id, idMiembro);
      } catch (error: any) {
        console.error("Error expulsando miembro:", error);
        alert(
          error?.response?.data?.message ||
            error?.message ||
            "No se pudo expulsar al miembro. Inténtalo de nuevo.",
        );
      }
    },
    [chat],
  );

  const handleSalirGrupo = useCallback(async () => {
    if (!chat.conversacionActiva) return;
    try {
      await chat.salirDelGrupo(chat.conversacionActiva.id);
      setModalConfigGrupo(false);
    } catch (error) {
      console.error("Error saliendo del grupo:", error);
    }
  }, [chat]);

  const handleOtorgarAdmin = useCallback(
    async (idMiembro: number, otorgar: boolean) => {
      if (!chat.conversacionActiva) return;
      try {
        await chat.otorgarAdminGrupo(
          chat.conversacionActiva.id,
          idMiembro,
          otorgar,
        );
      } catch (error: any) {
        console.error("Error cambiando permisos de admin del grupo:", error);
        alert(
          error?.response?.data?.message ||
            error?.message ||
            "No se pudo cambiar el permiso de admin. Inténtalo de nuevo.",
        );
      }
    },
    [chat],
  );

  const handleEliminarGrupoDefinitivo = useCallback(async () => {
    if (!chat.conversacionActiva) return;
    try {
      await chat.eliminarGrupoDefinitivamente(chat.conversacionActiva.id);
      setModalEliminarGrupo(false);
      setModalConfigGrupo(false);
    } catch (error) {
      console.error("Error eliminando el grupo:", error);
      throw error;
    }
  }, [chat]);

  const handleReenviar = useCallback(
    (idsConversaciones: number[]) => {
      if (!mensajeAReenviar) return;
      chat.reenviarMensaje(mensajeAReenviar, idsConversaciones);
      setMensajeAReenviar(null);
    },
    [chat, mensajeAReenviar],
  );

  const handleCambiarPermisoAdmin = useCallback(
    async (idEmpleado: number, permitido: boolean) => {
      try {
        await chatService.cambiarPermisoChatAdmin(idEmpleado, permitido);
        await cargarUsuarios();
        await chat.cargarConversaciones();
      } catch (error) {
        console.error("Error cambiando permiso:", error);
      }
    },
    [cargarUsuarios, chat],
  );

  return (
    <div className="flex h-full w-full bg-white dark:bg-[#0f172a] text-gray-800 dark:text-gray-100 overflow-hidden font-sans text-base">
      <ChatSidebar
        conversaciones={chat.conversaciones}
        conversacionActivaId={chat.conversacionActiva?.id ?? null}
        cargando={chat.cargando}
        usuariosEnLinea={chat.usuariosEnLinea}
        usuariosEscribiendo={chat.usuariosEscribiendo}
        userId={chat.userId}
        esAdminGlobal={esAdminGlobal}
        onSelectConversacion={chat.seleccionarConversacion}
        onNuevoChat={() => setModalNuevoChat(true)}
        onNuevoGrupo={() => setModalNuevoGrupo(true)}
        onOpenAdminPermissions={() => setModalPermisosAdmin(true)}
        onToggleFijar={handleToggleFijar}
        onToggleNotificaciones={handleToggleNotificaciones}
        onEliminarConversacion={() => setModalEliminar(true)}
      />

      <ChatWindow
        conversacion={chat.conversacionActiva}
        mensajes={chat.mensajes}
        cargandoMensajes={chat.cargandoMensajes}
        esAdmin={esAdminGlobal}
        userId={chat.userId}
        tienePermisoAdmin={tienePermisoAdmin}
        esConversacionConAdmin={esConversacionConAdmin}
        usuariosEscribiendo={chat.usuariosEscribiendo}
        usuariosEnLinea={chat.usuariosEnLinea}
        ultimasConexiones={chat.ultimasConexiones}
        onEnviarMensaje={chat.enviarMensaje}
        onEditarMensaje={chat.editarMensaje}
        onBorrarMensaje={chat.borrarMensaje}
        onFijarMensaje={chat.fijarMensaje}
        onToggleReaccion={chat.toggleReaccion}
        onReenviarMensaje={setMensajeAReenviar}
        onCargarMas={chat.cargarMasMensajes}
        onNotificarEscribiendo={chat.notificarEscribiendo}
        onAbrirConfiguracionGrupo={() => setModalConfigGrupo(true)}
        onAbrirEliminarGrupo={() => setModalEliminarGrupo(true)}
        esCreadorDeGrupo={esCreadorDeGrupoActivo}
        imagenPreview={imagenPreview}
        archivoPreview={archivoPreview}
        grabandoAudio={grabandoAudio}
        onSetImagenPreview={setImagenPreview}
        onSetArchivoPreview={setArchivoPreview}
        onSetGrabandoAudio={setGrabandoAudio}
        onCerrarPreviews={() => {
          setImagenPreview(null);
          setArchivoPreview(null);
          setGrabandoAudio(false);
        }}
        onCerrarImagen={() => setImagenPreview(null)}
        onCerrarArchivo={() => setArchivoPreview(null)}
      />

      <DeleteConfirmModal
        abierto={modalEliminar}
        esAdmin={esAdminGlobal}
        nombreConversacion={
          chat.conversacionActiva?.nombre || "esta conversación"
        }
        onConfirmar={handleEliminarConfirmar}
        onCancelar={() => setModalEliminar(false)}
      />

      <NewChatModal
        abierto={modalNuevoChat}
        usuarios={usuarios}
        usuariosEnLinea={chat.usuariosEnLinea}
        onCrear={handleCrearChat}
        onCerrar={() => setModalNuevoChat(false)}
        userId={chat.userId}
        esAdminGlobal={esAdminGlobal}
        tienePermisoAdmin={tienePermisoAdmin}
      />

      <NewGroupModal
        abierto={modalNuevoGrupo}
        usuarios={usuarios}
        usuariosEnLinea={chat.usuariosEnLinea}
        onCrear={handleCrearGrupo}
        onCerrar={() => setModalNuevoGrupo(false)}
        userId={chat.userId}
      />

      <GroupSettingsModal
        abierto={modalConfigGrupo}
        conversacion={chat.conversacionActiva}
        esAdminDeGrupo={esAdminDeGrupoActivo}
        esCreadorDeGrupo={esCreadorDeGrupoActivo}
        usuariosDisponibles={usuarios}
        onEditarGrupo={handleEditarGrupo}
        onAgregarMiembros={handleAgregarMiembros}
        onExpulsarMiembro={handleExpulsarMiembro}
        onOtorgarAdmin={handleOtorgarAdmin}
        onSalirGrupo={handleSalirGrupo}
        onCerrar={() => setModalConfigGrupo(false)}
      />

      <EliminarGrupoModal
        abierto={modalEliminarGrupo}
        nombreGrupo={chat.conversacionActiva?.nombre || "este grupo"}
        onConfirmar={handleEliminarGrupoDefinitivo}
        onCancelar={() => setModalEliminarGrupo(false)}
      />

      <AdminPermissionsModal
        abierto={modalPermisosAdmin}
        onCerrar={() => setModalPermisosAdmin(false)}
        onPermisoCambiado={handleCambiarPermisoAdmin}
      />

      <ReenviarMensajeModal
        abierto={!!mensajeAReenviar}
        mensaje={mensajeAReenviar}
        conversaciones={chat.conversaciones}
        onReenviar={handleReenviar}
        onCerrar={() => setMensajeAReenviar(null)}
      />
    </div>
  );
}
