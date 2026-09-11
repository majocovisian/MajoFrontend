"use client";
import { useEffect, useRef } from "react";
import { io, Socket } from "socket.io-client";
import { useNotifications } from "@/features/layout/context/NotificationsContext";
import type { LayoutNotification } from "@/types/notificacion.types";
import { SOCKET_URL } from "@/lib/config";

export function useNotificacionNoticias(usuarioId: string | null) {
    const { push } = useNotifications();
    const pushRef = useRef(push);
    pushRef.current = push;

    useEffect(() => {
        if (!usuarioId) return;

        const normalizedUrl = SOCKET_URL.replace(/\/+$/, "");

        const socket: Socket = io(`${normalizedUrl}/notificaciones`, {
            query: { userId: usuarioId },
            transports: ['websocket', 'polling'],
        });

        socket.on('anuncio_publicado', (data: {
            titulo: string;
            descripcion: string;
            href?: string;
            createdAt: string;
        }) => {
            console.log('📢 Nuevo anuncio recibido en tiempo real:', data);

            pushRef.current({
                id: Date.now(),
                kind: "noticia",
                priority: "media",
                title: data.titulo || 'Nuevo Anuncio',
                description: data.descripcion || '',
                href: data.href || '/noticias',
                read: false,
                createdAt: new Date(data.createdAt).toLocaleString("es-ES", {
                    day: "numeric",
                    month: "short",
                    hour: "2-digit",
                    minute: "2-digit",
                }),
            } as LayoutNotification);
        });

        socket.emit('join_user_room', { userId: usuarioId });

        socket.on('connect', () => console.log('✅ Conectado al servidor de notificaciones'));
        socket.on('disconnect', () => console.log('❌ Desconectado del servidor de notificaciones'));

        return () => {
            socket.disconnect();
            socket.off('anuncio_publicado');
        };
    }, [usuarioId]);
}