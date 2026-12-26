"use client";

import * as React from "react";
import api from "@/lib/api";
import type {
  LayoutNotification,
  NotificationKind,
} from "@/types/notificacion.types";

interface NotificacionGuardada {
  id: number | string;
  titulo: string;
  descripcion: string | null;
  href: string | null;
  leida: boolean;
  creado_en: string;
}

interface NotificationsContextValue {
  notifications: LayoutNotification[];
  push: (notification: LayoutNotification) => void;
  markRead: (id: number) => void;
  markAllRead: () => void;
}

const NotificationsContext = React.createContext<NotificationsContextValue | null>(null);

function tipoPorRuta(href: string | null): NotificationKind {
  if (href?.startsWith("/tareas")) return "tarea";
  if (href?.startsWith("/noticias")) return "noticia";
  return "sistema";
}

function aNotificacion(n: NotificacionGuardada): LayoutNotification {
  return {
    id: Number(n.id),
    kind: tipoPorRuta(n.href),
    priority: "media",
    title: n.titulo,
    description: n.descripcion ?? "",
    href: n.href ?? undefined,
    read: n.leida,
    createdAt: new Date(n.creado_en).toLocaleString("es-ES", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    }),
  };
}

export function NotificationsProvider({ children }: { children: React.ReactNode }) {
  const [notifications, setNotifications] =
    React.useState<LayoutNotification[]>([]);

  const cargar = React.useCallback(async () => {
    try {
      const data = (await api.get("/noticias/notificaciones")) as unknown as NotificacionGuardada[];
      setNotifications(data.map(aNotificacion));
    } catch (error) {
      console.error("No se pudieron cargar las notificaciones:", error);
    }
  }, []);

  React.useEffect(() => {
    void cargar();
  }, [cargar]);

  const push = React.useCallback(() => {
    void cargar();
  }, [cargar]);

  const markRead = React.useCallback(
    (id: number) => {
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, read: true } : n)),
      );
      api.patch(`/noticias/notificaciones/${id}/leida`).catch(() => cargar());
    },
    [cargar],
  );

  const markAllRead = React.useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    api.patch("/noticias/notificaciones/leidas").catch(() => cargar());
  }, [cargar]);

  const value = React.useMemo(
    () => ({ notifications, push, markRead, markAllRead }),
    [notifications, push, markRead, markAllRead],
  );

  return (
    <NotificationsContext.Provider value={value}>
      {children}
    </NotificationsContext.Provider>
  );
}

export function useNotifications() {
  const ctx = React.useContext(NotificationsContext);
  if (!ctx) {
    throw new Error("useNotifications debe usarse dentro de <NotificationsProvider>");
  }
  return ctx;
}
