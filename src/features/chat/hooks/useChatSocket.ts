"use client";

import { useEffect, useRef, useCallback } from "react";
import { getChatSocket } from "../services/chatSocket";
import type {
  Mensaje,
  Reaccion,
  CrearMensajeDto,
  ActualizarMensajeDto,
} from "../types/chat.types";

interface UseChatSocketProps {
  onNuevoMensaje: (mensaje: Mensaje) => void;
  onMensajeActualizado: (mensaje: Mensaje) => void;
  onMensajeLeido: (data: {
    id_conversacion: number;
    id_mensaje: number;
    id_empleado: number;
  }) => void;
  onUsuarioEscribiendo: (data: {
    idEmpleado: number;
    id_conversacion: number;
  }) => void;
  onReaccionAgregada: (reaccion: Reaccion) => void;
  onReaccionQuitada: (data: {
    id_mensaje: number;
    id_empleado: number;
    emoji: string;
  }) => void;
  onConversacionEliminada: (data: {
    id_conversacion: number;
    id_empleado?: number;
    paraTodos?: boolean;
  }) => void;
  onSonidoNotificacion: () => void;
  onPermisoAdminActualizado: (data: {
    idEmpleado: number;
    permitido: boolean;
  }) => void;
  /** Se dispara solo tras una RECONEXIÓN exitosa (no en la conexión inicial).
   * Úsalo para volver a pedir el estado actual una sola vez (ej. GET /api/chat/...)
   * y así no perder mensajes que llegaron mientras el socket estuvo caído. */
  onReconectado?: () => void;
  /** Alguien te agregó a una conversación (grupo nuevo o existente). */
  onAgregadoAConversacion?: (data: { id_conversacion: number }) => void;
}

export function useChatSocket({
  onNuevoMensaje,
  onMensajeActualizado,
  onMensajeLeido,
  onUsuarioEscribiendo,
  onReaccionAgregada,
  onReaccionQuitada,
  onConversacionEliminada,
  onSonidoNotificacion,
  onPermisoAdminActualizado,
  onReconectado,
  onAgregadoAConversacion,
}: UseChatSocketProps) {
  const callbacksRef = useRef({
    onNuevoMensaje,
    onMensajeActualizado,
    onMensajeLeido,
    onUsuarioEscribiendo,
    onReaccionAgregada,
    onReaccionQuitada,
    onConversacionEliminada,
    onSonidoNotificacion,
    onPermisoAdminActualizado,
    onReconectado,
    onAgregadoAConversacion,
  });

  useEffect(() => {
    callbacksRef.current = {
      onNuevoMensaje,
      onMensajeActualizado,
      onMensajeLeido,
      onUsuarioEscribiendo,
      onReaccionAgregada,
      onReaccionQuitada,
      onConversacionEliminada,
      onSonidoNotificacion,
      onPermisoAdminActualizado,
      onReconectado,
      onAgregadoAConversacion,
    };
  }, [
    onNuevoMensaje,
    onMensajeActualizado,
    onMensajeLeido,
    onUsuarioEscribiendo,
    onReaccionAgregada,
    onReaccionQuitada,
    onConversacionEliminada,
    onSonidoNotificacion,
    onPermisoAdminActualizado,
    onReconectado,
    onAgregadoAConversacion,
  ]);

  useEffect(() => {
    // ✅ El socket es un singleton compartido (ver services/chatSocket.ts):
    // useChatPresence ya lo conecta apenas hay sesión, desde el layout. Acá
    // solo lo reutilizamos y colgamos los listeners de la página de chat -
    // nunca creamos una segunda conexión al namespace /chat.
    const socket = getChatSocket();
    if (!socket) {
      console.warn("[useChatSocket] No hay token disponible, no se conectará");
      return;
    }

    // "reconnect" (nivel manager) solo dispara tras una RECONEXIÓN exitosa,
    // nunca en la conexión inicial. Es el punto correcto para re-sincronizar
    // los mensajes/estado que se hayan perdido mientras el socket estuvo
    // caído - una sola llamada, no un polling recurrente.
    socket.io.on("reconnect", () => {
      console.log("[useChatSocket] reconectado - resincronizando estado");
      callbacksRef.current.onReconectado?.();
    });

    // Listeners estándar
    socket.on("nuevo_mensaje", (data) =>
      callbacksRef.current.onNuevoMensaje(data),
    );
    socket.on("mensaje_actualizado", (data) =>
      callbacksRef.current.onMensajeActualizado(data),
    );
    socket.on("mensaje_leido", (data) =>
      callbacksRef.current.onMensajeLeido(data),
    );
    socket.on("usuario_escribiendo", (data) =>
      callbacksRef.current.onUsuarioEscribiendo(data),
    );
    socket.on("reaccion_agregada", (data) =>
      callbacksRef.current.onReaccionAgregada(data),
    );
    socket.on("reaccion_quitada", (data) =>
      callbacksRef.current.onReaccionQuitada(data),
    );
    socket.on("conversacion_eliminada", (data) =>
      callbacksRef.current.onConversacionEliminada(data),
    );
    socket.on("sonido_notificacion", () =>
      callbacksRef.current.onSonidoNotificacion(),
    );
    socket.on("permiso_admin_actualizado", (data) =>
      callbacksRef.current.onPermisoAdminActualizado(data),
    );
    socket.on("agregado_a_conversacion", (data) =>
      callbacksRef.current.onAgregadoAConversacion?.(data),
    );

    return () => {
      socket.off("nuevo_mensaje");
      socket.off("mensaje_actualizado");
      socket.off("mensaje_leido");
      socket.off("usuario_escribiendo");
      socket.off("reaccion_agregada");
      socket.off("reaccion_quitada");
      socket.off("conversacion_eliminada");
      socket.off("sonido_notificacion");
      socket.off("permiso_admin_actualizado");
      socket.off("agregado_a_conversacion");
      socket.io.off("reconnect");
      // ✅ NO socket.disconnect(): la conexión es compartida con el resto
      // de la sesión (useChatPresence, en el layout). Cortarla acá haría
      // que el usuario apareciera desconectado apenas sale de /chat, y
      // desconectaría a los demás módulos que reusen este mismo socket.
      // Se desconecta solo en useAuth.logout() -> disconnectChatSocket().
    };
  }, []);

  const emit = useCallback((event: string, data: any) => {
    getChatSocket()?.emit(event, data);
  }, []);

  // Métodos SIN idEmpleado en el payload (el backend lo obtiene del JWT)
  return {
    enviarMensaje: useCallback(
      (dto: CrearMensajeDto) => emit("enviar_mensaje", dto),
      [emit],
    ),
    actualizarMensaje: useCallback(
      (data: { id_mensaje: number; datos: ActualizarMensajeDto }) =>
        emit("actualizar_mensaje", data),
      [emit],
    ),
    marcarLeido: useCallback(
      (data: { id_conversacion: number; id_mensaje: number }) =>
        emit("marcar_leido", data),
      [emit],
    ),
    escribiendo: useCallback(
      (data: { id_conversacion: number }) => emit("escribiendo", data),
      [emit],
    ),
    agregarReaccion: useCallback(
      (data: { id_mensaje: number; emoji: string }) =>
        emit("agregar_reaccion", data),
      [emit],
    ),
    quitarReaccion: useCallback(
      (data: { id_mensaje: number; emoji: string }) =>
        emit("quitar_reaccion", data),
      [emit],
    ),
    eliminarConversacionParaMi: useCallback(
      (data: { id_conversacion: number }) =>
        emit("eliminar_conversacion_para_mi", data),
      [emit],
    ),
    eliminarConversacionParaTodos: useCallback(
      (data: { id_conversacion: number }) =>
        emit("eliminar_conversacion_para_todos", data),
      [emit],
    ),
  };
}