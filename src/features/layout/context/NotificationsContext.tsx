"use client";

import * as React from "react";
import type { LayoutNotification } from "@/types/notificacion.types";

interface NotificationsContextValue {
  notifications: LayoutNotification[];
  push: (notification: LayoutNotification) => void;
  markRead: (id: number) => void;
  markAllRead: () => void;
}

const NotificationsContext = React.createContext<NotificationsContextValue | null>(null);

export function NotificationsProvider({ children }: { children: React.ReactNode }) {
  const [notifications, setNotifications] =
    React.useState<LayoutNotification[]>([]);

  const push = React.useCallback((notification: LayoutNotification) => {
    setNotifications((prev) => [notification, ...prev]);
  }, []);

  const markRead = React.useCallback((id: number) => {
    setNotifications((prev) => prev.filter((notification) => notification.id !== id));
  }, []);

  const markAllRead = React.useCallback(() => {
    setNotifications([]);
  }, []);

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