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

  onReconectado?: () => void;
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
    const socket = getChatSocket();
    if (!socket) {
      console.warn("[useChatSocket] No hay token disponible, no se conectará");
      return;
    }

    socket.io.on("reconnect", () => {
      console.log("[useChatSocket] reconectado - resincronizando estado");
      callbacksRef.current.onReconectado?.();
    });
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
    };
  }, []);

  const emit = useCallback((event: string, data: any) => {
    getChatSocket()?.emit(event, data);
  }, []);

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