"use client";

import { useEffect, useRef, useCallback } from "react";
import { io, Socket } from "socket.io-client";
import { SOCKET_URL } from "@/lib/config";
import type {
  Mensaje,
  Reaccion,
  CrearMensajeDto,
  ActualizarMensajeDto,
} from "../types/chat.types";

const normalizedSocketUrl = SOCKET_URL.replace(/\/+$/, "");

function getToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return (
      localStorage.getItem("token") ||
      localStorage.getItem("accessToken") ||
      JSON.parse(localStorage.getItem("authUser") || "null")?.token ||
      null
    );
  } catch {
    return null;
  }
}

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
  const socketRef = useRef<Socket | null>(null);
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
    const token = getToken();
    if (!token) {
      console.warn("[useChatSocket] No hay token disponible, no se conectará");
      return;
    }

    const socket = io(`${normalizedSocketUrl}/chat`, {
      transports: ["websocket", "polling"],
      path: "/socket.io",
      withCredentials: false,
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 30_000,
      // Infinity: el socket de chat nunca deja de reintentar por sí solo -
      // no depende de que el usuario recargue la página.
      reconnectionAttempts: Infinity,
      auth: { token }, // ✅ Pasar token JWT aquí
      query: { token }, // Fallback para algunos servidores
    });

    socket.on("connect_error", (err) => {
      console.error("[useChatSocket] error de conexión:", err.message);
    });

    socket.on("connect", () => {
      console.log(`[useChatSocket] conectado al namespace /chat en ${normalizedSocketUrl} con JWT`);
    });

    // Manejar reconexión con token actualizado
    socket.on("reconnect_attempt", () => {
      const newToken = getToken();
      if (newToken) {
        socket.auth = { token: newToken };
        socket.io.opts.query = { token: newToken };
        console.log("[useChatSocket] Token actualizado para reconexión");
      } else {
        console.warn("[useChatSocket] No hay token para reconectar");
      }
    });

    // "reconnect" (nivel manager) solo dispara tras una RECONEXIÓN exitosa,
    // nunca en la conexión inicial. Es el punto correcto para re-sincronizar
    // los mensajes/estado que se hayan perdido mientras el socket estuvo
    // caído - una sola llamada, no un polling recurrente.
    socket.io.on("reconnect", () => {
      console.log("[useChatSocket] reconectado - resincronizando estado");
      callbacksRef.current.onReconectado?.();
    });

    socketRef.current = socket;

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
      socket.disconnect();
    };
  }, []);

  const emit = useCallback((event: string, data: any) => {
    socketRef.current?.emit(event, data);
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