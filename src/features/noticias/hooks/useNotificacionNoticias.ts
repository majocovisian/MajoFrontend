"use client";
import { useEffect } from "react";
import { io, Socket } from "socket.io-client";
import { useNotifications } from "@/features/layout/context/NotificationsContext";
import type { LayoutNotification } from "@/types/notificacion.types";
import { SOCKET_URL } from "@/lib/config"; // ✅ NUEVO: Importamos la URL centralizada

export function useNotificacionNoticias(usuarioId: string | null) {
    const { push } = useNotifications();

    useEffect(() => {
        if (!usuarioId) return;

        // ✅ Usamos SOCKET_URL importado y nos aseguramos de que no tenga barra final
        const normalizedUrl = SOCKET_URL.replace(/\/+$/, "");

        // Conectar al namespace de notificaciones
        const socket: Socket = io(`${normalizedUrl}/notificaciones`, {
            query: { userId: usuarioId },
            transports: ['websocket', 'polling'],
        });

        // Escuchar evento de nuevo anuncio
        socket.on('anuncio_publicado', (data: {
            titulo: string;
            descripcion: string;
            href?: string;
            createdAt: string;
        }) => {
            console.log('📢 Nuevo anuncio recibido en tiempo real:', data);

            push({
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

        // Unirse a la sala personal
        socket.emit('join_user_room', { userId: usuarioId });

        socket.on('connect', () => console.log('✅ Conectado al servidor de notificaciones'));
        socket.on('disconnect', () => console.log('❌ Desconectado del servidor de notificaciones'));

        // Cleanup
        return () => {
            socket.disconnect();
            socket.off('anuncio_publicado');
        };
    }, [usuarioId, push]);
}