"use client";

import { useCallback, useEffect, useRef } from "react";

const SONIDO_URL = "/sounds/notification.mp3";

export function useChatNotifications() {
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const getAudio = useCallback(() => {
    if (!audioRef.current) {
      audioRef.current = new Audio(SONIDO_URL);
      audioRef.current.volume = 0.5;
    }
    return audioRef.current;
  }, []);

  const reproducirSonido = useCallback(() => {
    try {
      const audio = getAudio();
      audio.currentTime = 0;
      audio.play().catch(() => {});
    } catch {}
  }, [getAudio]);

  const solicitarPermisoNotificaciones = useCallback(async () => {
    if (typeof window === "undefined" || !("Notification" in window)) return;
    if (Notification.permission === "default") {
      try {
        await Notification.requestPermission();
      } catch {}
    }
  }, []);

  // Los navegadores bloquean el audio y el permiso de notificaciones hasta
  // que hay un gesto del usuario: con el primer click/tecla se "ceba" el
  // audio y se pide el permiso (pedirlo al cargar la página suele ignorarse).
  useEffect(() => {
    if (typeof window === "undefined") return;
    const habilitar = () => {
      const audio = getAudio();
      audio.muted = true;
      audio
        .play()
        .then(() => {
          audio.pause();
          audio.currentTime = 0;
          audio.muted = false;
        })
        .catch(() => {
          audio.muted = false;
        });
      solicitarPermisoNotificaciones();
      window.removeEventListener("pointerdown", habilitar);
      window.removeEventListener("keydown", habilitar);
    };
    window.addEventListener("pointerdown", habilitar);
    window.addEventListener("keydown", habilitar);
    return () => {
      window.removeEventListener("pointerdown", habilitar);
      window.removeEventListener("keydown", habilitar);
    };
  }, [getAudio, solicitarPermisoNotificaciones]);

  const mostrarNotificacion = useCallback(
    (
      titulo: string,
      cuerpo: string,
      opciones?: { tag?: string; onClick?: () => void },
    ) => {
      if (typeof window === "undefined" || !("Notification" in window)) return;
      if (Notification.permission !== "granted") return;
      if (document.hasFocus()) return;

      try {
        const n = new Notification(titulo, {
          body: cuerpo,
          icon: "/images/logo-icono.png",
          tag: opciones?.tag,
        });
        n.onclick = () => {
          window.focus();
          opciones?.onClick?.();
          n.close();
        };
      } catch {}
    },
    [],
  );

  return {
    reproducirSonido,
    solicitarPermisoNotificaciones,
    mostrarNotificacion,
  };
}
