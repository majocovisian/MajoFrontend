"use client";

import { useState } from "react";
import Link from "next/link";
import { Bell, CheckCircle2, ClipboardList, Megaphone, Newspaper, Timer } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useNotifications } from "../context/NotificationsContext";
import { cn } from "@/lib/utils";
import type {
  LayoutNotification,
  NotificationKind,
  NotificationStyle,
} from "@/types/notificacion.types";

const notificationStyles: Record<NotificationKind, NotificationStyle> = {
  noticia: {
    icon: Newspaper,
    label: "Noticias",
    className: "bg-blue-50 text-[#004a99] dark:bg-blue-500/10 dark:text-blue-200",
  },
  sistema: {
    icon: Megaphone,
    label: "Sistema",
    className: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200",
  },
  tarea: {
    icon: ClipboardList,
    label: "Tareas",
    className: "bg-violet-50 text-violet-700 dark:bg-violet-500/10 dark:text-violet-200",
  },
  asistencia: {
    icon: Timer,
    label: "Asistencia",
    className: "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-200",
  },
};

export function DashboardNotificationsPopover() {
  const { notifications, markRead, markAllRead } = useNotifications();
  const unreadCount = notifications.filter((item) => !item.read).length;
  const [abierto, setAbierto] = useState(false);

  return (
    <Popover open={abierto} onOpenChange={setAbierto}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className="relative flex h-9 w-9 items-center justify-center rounded-md text-slate-600 transition-colors hover:bg-slate-200 hover:text-[#004a99] dark:text-white dark:hover:bg-slate-700 dark:hover:text-blue-200"
          title="Notificaciones"
          aria-label="Notificaciones"
        >
          <Bell size={18} />
          {unreadCount > 0 && (
            <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full border border-sidebar bg-red-500 px-1 text-[9px] font-black leading-none text-white">
              {unreadCount}
            </span>
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        sideOffset={10}
        className="w-[340px] gap-0 overflow-hidden rounded-md border border-slate-200 bg-white p-0 shadow-2xl dark:border-slate-800 dark:bg-slate-950"
      >
        <div className="border-b border-slate-100 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#004a99] dark:text-blue-200">
                Centro de alertas
              </p>
              <h2 className="text-sm font-black uppercase tracking-wide text-slate-900 dark:text-white">
                Notificaciones
              </h2>
            </div>
            <span className="rounded-md border border-[#004a99]/15 bg-[#004a99]/10 px-2 py-1 text-[10px] font-black text-[#004a99] dark:border-blue-400/20 dark:bg-blue-400/10 dark:text-blue-200">
              {unreadCount} nuevas
            </span>
          </div>
        </div>
        <div className="max-h-[320px] overflow-y-auto p-2">
          {notifications.length === 0 && (
            <p className="px-3 py-6 text-center text-xs font-medium text-slate-500 dark:text-slate-400">
              Sin notificaciones
            </p>
          )}
          {notifications.map((notification) => (
            <NotificationItem
              key={notification.id}
              notification={notification}
              onRead={() => {
                markRead(notification.id);
                if (notification.href) setAbierto(false);
              }}
            />
          ))}
        </div>
        <div className="border-t border-slate-100 bg-slate-50 p-2 dark:border-slate-800 dark:bg-slate-900">
          <button
            type="button"
            onClick={markAllRead}
            className="flex h-9 w-full items-center justify-center gap-2 rounded-md text-[10px] font-black uppercase tracking-widest text-slate-600 transition-colors hover:bg-white hover:text-[#004a99] dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-blue-200"
          >
            <CheckCircle2 size={14} />
            Marcar todo como leido
          </button>
        </div>
      </PopoverContent>
    </Popover>
  );
}

function NotificationItem({
  notification,
  onRead,
}: {
  notification: LayoutNotification;
  onRead: () => void;
}) {
  const style = notificationStyles[notification.kind];
  const Icon = style.icon;

  const content = (
    <div
      onClick={onRead}
      className={cn(
        "group flex gap-3 rounded-md border p-3 transition-colors",
        notification.read
          ? "border-transparent hover:bg-slate-50 dark:hover:bg-slate-900"
          : "border-[#004a99]/10 bg-[#004a99]/5 hover:bg-[#004a99]/10 dark:border-blue-400/10 dark:bg-blue-400/10",
      )}
    >
      <div className={cn("mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-md", style.className)}>
        <Icon size={17} />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <p className="line-clamp-1 text-xs font-black uppercase tracking-wide text-slate-900 dark:text-white">
            {notification.title}
          </p>
          {!notification.read && (
            <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-red-500" />
          )}
        </div>
        <p className="mt-1 line-clamp-2 text-[11px] font-medium leading-4 text-slate-500 dark:text-slate-400">
          {notification.description}
        </p>
        <div className="mt-2 flex items-center justify-between gap-2">
          <span className="text-[9px] font-black uppercase tracking-widest text-slate-400">
            {style.label}
          </span>
          <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
            {notification.createdAt}
          </span>
        </div>
      </div>
    </div>
  );

  if (!notification.href) return content;
  return (
    <Link href={notification.href} className="block outline-none">
      {content}
    </Link>
  );
}