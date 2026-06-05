import type { LucideIcon } from "lucide-react";

export type NotificationKind = "noticia" | "sistema" | "tarea" | "asistencia";
export type NotificationPriority = "alta" | "media" | "baja";

export interface LayoutNotification {
  id: number;
  title: string;
  description: string;
  kind: NotificationKind;
  priority: NotificationPriority;
  href?: string;
  createdAt: string;
  read: boolean;
}

export interface NotificationStyle {
  icon: LucideIcon;
  label: string;
  className: string;
}

