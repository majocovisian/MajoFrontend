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
} from "./modals";
import type { Adjunto } from "../types/chat.types";

export function ChatContainer() {
  const chat = useChat();
  const { getRole } = useSession();
  const rol = getRole();

  const esAdminGlobal =
    chat.esAdmin ||
    String(rol).toUpperCase() === "ADMIN" ||
    String(rol).toUpperCase() === "SUPERVISOR";

  const tienePermisoAdmin = chat.tienePermisoAdmin;

  const [modalEliminar, setModalEliminar] = useState(false);
  const [modalNuevoChat, setModalNuevoChat] = useState(false);
  const [modalNuevoGrupo, setModalNuevoGrupo] = useState(false);
  const [modalConfigGrupo, setModalConfigGrupo] = useState(false);
  const [modalPermisosAdmin, setModalPermisosAdmin] = useState(false);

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
    if (modalNuevoChat || modalNuevoGrupo || modalPermisosAdmin) {
      cargarUsuarios();
    }
  }, [modalNuevoChat, modalNuevoGrupo, modalPermisosAdmin, cargarUsuarios]);

  // ✅ REEMPLAZADO: ya no depende del array `usuarios` (que solo se carga al
  // abrir un modal, y podía dejar el bloqueo del input en `false` para
  // siempre si el usuario nunca abrió esos modales en la sesión).
  //
  // Ahora usa `tiene_admin_en_chat`, calculado por el backend con el MISMO
  // criterio exacto que valida el envío de mensajes en chat.service.ts, así
  // que frontend y backend jamás se desincronizan. Además, si el usuario es
  // ADMIN o SUPERVISOR, nunca se bloquea (ni siquiera hablando con un admin).
  const esConversacionConAdmin =
    !esAdminGlobal && !!chat.conversacionActiva?.tiene_admin_en_chat;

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
    async (participantes: number[], nombre?: string, url_avatar?: string) => {
      try {
        const conv = await chat.crearConversacion({
          tipo: participantes.length > 1 ? "grupo" : "directo",
          nombre,
          participantes,
          url_avatar,
        });
        if (conv) {
          setModalNuevoChat(false);
          setModalNuevoGrupo(false);
          chat.seleccionarConversacion(conv);
        }
      } catch (error) {
        console.error("Error creando conversación:", error);
      }
    },
    [chat],
  );

  const handleChatAdmin = useCallback(async () => {
    try {
      const todosUsuarios = await chatService.obtenerUsuarios();
      const admins = todosUsuarios.filter(
        (u: any) =>
          u.rol?.toUpperCase() === "ADMIN" ||
          u.rol?.toUpperCase() === "SUPERVISOR",
      );

      if (admins.length === 0) {
        alert("No se encontraron administradores o supervisores");
        return;
      }

      const adminIds = admins.map((a: any) => a.id);
      const conv = await chat.crearConversacion({
        tipo: adminIds.length > 1 ? "grupo" : "directo",
        nombre:
          adminIds.length > 1 ? "Comunicación con Administración" : undefined,
        participantes: adminIds,
      });

      if (conv) {
        chat.seleccionarConversacion(conv);
      }
    } catch (error) {
      console.error("Error creando chat con admin:", error);
    }
  }, [chat]);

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
      } catch (error) {
        console.error("Error editando grupo:", error);
      }
    },
    [chat],
  );

  const handleAgregarMiembros = useCallback(
    async (nuevosIds: number[]) => {
      if (!chat.conversacionActiva) return;
      try {
        await chat.agregarMiembrosGrupo(chat.conversacionActiva.id, nuevosIds);
      } catch (error) {
        console.error("Error agregando miembros:", error);
      }
    },
    [chat],
  );

  const handleExpulsarMiembro = useCallback(
    async (idMiembro: number) => {
      if (!chat.conversacionActiva) return;
      try {
        await chat.expulsarMiembroGrupo(chat.conversacionActiva.id, idMiembro);
      } catch (error) {
        console.error("Error expulsando miembro:", error);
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

  const handleCambiarPermisoAdmin = useCallback(
    async (idEmpleado: number, permitido: boolean) => {
      try {
        await chatService.cambiarPermisoChatAdmin(idEmpleado, permitido);
        await cargarUsuarios();
        await chat.cargarConversaciones();
        // ✅ Ya NO se recarga la página cuando idEmpleado === chat.userId:
        // useChat.handlePermisoAdminActualizado actualiza el estado en vivo
        // vía el evento de socket permiso_admin_actualizado, así que el
        // window.location.reload() (que rompía la experiencia en tiempo
        // real y perdía el estado de la conversación abierta) ya no es
        // necesario.
      } catch (error) {
        console.error("Error cambiando permiso:", error);
      }
    },
    [cargarUsuarios, chat],
  );

  return (
    <div className="flex h-full w-full bg-white dark:bg-[#111b21] text-gray-800 dark:text-gray-100 overflow-hidden">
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
        onEnviarMensaje={chat.enviarMensaje}
        onEditarMensaje={chat.editarMensaje}
        onBorrarMensaje={chat.borrarMensaje}
        onFijarMensaje={chat.fijarMensaje}
        onToggleReaccion={chat.toggleReaccion}
        onCargarMas={chat.cargarMasMensajes}
        onNotificarEscribiendo={chat.notificarEscribiendo}
        onEliminarConversacion={() => setModalEliminar(true)}
        onAbrirConfiguracionGrupo={() => setModalConfigGrupo(true)}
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
      />

      <NewGroupModal
        abierto={modalNuevoGrupo}
        usuarios={usuarios}
        usuariosEnLinea={chat.usuariosEnLinea}
        onCrear={handleCrearChat}
        onCerrar={() => setModalNuevoGrupo(false)}
        userId={chat.userId}
        esAdminGlobal={esAdminGlobal}
      />

      <GroupSettingsModal
        abierto={modalConfigGrupo}
        conversacion={chat.conversacionActiva}
        esAdminDeGrupo={
          (chat.conversacionActiva?.participantes ?? []).includes(
            chat.userId,
          ) || false
        }
        usuariosDisponibles={usuarios}
        onEditarGrupo={handleEditarGrupo}
        onAgregarMiembros={handleAgregarMiembros}
        onExpulsarMiembro={handleExpulsarMiembro}
        onSalirGrupo={handleSalirGrupo}
        onCerrar={() => setModalConfigGrupo(false)}
      />

      <AdminPermissionsModal
        abierto={modalPermisosAdmin}
        onCerrar={() => setModalPermisosAdmin(false)}
        onPermisoCambiado={handleCambiarPermisoAdmin}
      />
    </div>
  );
}
