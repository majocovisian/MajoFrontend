"use client";

import { useCallback, useRef } from "react";

export function useChatNotifications() {
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const reproducirSonido = useCallback(() => {
    try {
      if (!audioRef.current) {
        audioRef.current = new Audio("/sounds/notification.mp3");
        audioRef.current.volume = 0.5;
      }
      audioRef.current.currentTime = 0;
      audioRef.current.play().catch(() => {});
    } catch {}
  }, []);

  const solicitarPermisoNotificaciones = useCallback(async () => {
    if (typeof window === "undefined" || !("Notification" in window)) return;
    if (Notification.permission === "default") {
      await Notification.requestPermission();
    }
  }, []);

  const mostrarNotificacion = useCallback((titulo: string, cuerpo: string) => {
    if (typeof window === "undefined" || !("Notification" in window)) return;
    if (Notification.permission !== "granted") return;
    if (document.hasFocus()) return;

    new Notification(titulo, {
      body: cuerpo,
      icon: "/favicon.ico",
      tag: "chat-notification",
    });
  }, []);

  return {
    reproducirSonido,
    solicitarPermisoNotificaciones,
    mostrarNotificacion,
  };
}
