"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { getChatSocket } from "../services/chatSocket";
import { chatService } from "../services/chat.service";
import { useChatNotifications } from "./useChatNotifications";
import type { Mensaje } from "../types/chat.types";

export function useChatNotificacionesGlobales(
  userId: number | string | null | undefined,
) {
  const router = useRouter();
  const pathname = usePathname();
  const { reproducirSonido, mostrarNotificacion } = useChatNotifications();
  const silenciadasRef = useRef<Map<number, boolean>>(new Map());

  const enChat = pathname === "/chat";

  useEffect(() => {
    if (!userId || enChat) return;
    const socket = getChatSocket();
    if (!socket) return;

    const conversacionSilenciada = async (id: number) => {
      if (!silenciadasRef.current.has(id)) {
        try {
          const lista = await chatService.obtenerConversaciones();
          silenciadasRef.current.clear();
          lista.forEach((c) =>
            silenciadasRef.current.set(c.id, c.notificaciones_activas === false),
          );
        } catch {
          return false;
        }
      }
      return silenciadasRef.current.get(id) === true;
    };

    const onNuevoMensaje = async (mensaje: Mensaje) => {
      if (Number(mensaje.id_remitente) === Number(userId) || mensaje.anulado) {
        return;
      }
      if (await conversacionSilenciada(mensaje.id_conversacion)) return;

      const detalle = mensaje.remitente?.usuario_detalle;
      const nombre = `${detalle?.nombres ?? ""} ${detalle?.apellidos ?? ""}`.trim();
      reproducirSonido();
      mostrarNotificacion(
        nombre || "Nuevo mensaje",
        mensaje.texto ?? "📎 Archivo adjunto",
        {
          tag: `chat-${mensaje.id_conversacion}`,
          onClick: () => router.push("/chat"),
        },
      );
    };

    socket.on("nuevo_mensaje", onNuevoMensaje);
    return () => {
      socket.off("nuevo_mensaje", onNuevoMensaje);
    };
  }, [userId, enChat, reproducirSonido, mostrarNotificacion, router]);
}
