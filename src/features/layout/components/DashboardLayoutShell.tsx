"use client";

import type { ReactNode } from "react";
import { SidebarProvider } from "@/components/ui/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useNotificacionTareas } from "@/features/tareas/hooks/useNotificacionTareas";
import { useNotificacionFacturas } from "@/features/facturas/hooks/useNotificacionFacturas";
import { useNotificacionJustificaciones } from "@/features/justificaciones/hooks/useNotificacionJustificaciones";
import {
  DASHBOARD_SIDEBAR_ICON_WIDTH,
  DASHBOARD_SIDEBAR_WIDTH,
} from "../constants/layout.constants";
import { NotificationsProvider } from "../context/NotificationsContext";
import { useLayoutSession } from "../hooks/useLayoutSession";
import { useSessionGuard } from "../hooks/useSessionGuard";
import { DashboardNavbar } from "./DashboardNavbar";
import { DashboardSidebar } from "./DashboardSidebar";
import { useNotificacionNoticias } from "@/features/noticias/hooks/useNotificacionNoticias";
import { useChatPresence } from "@/features/chat/hooks/useChatPresence";
import { useChatNotificacionesGlobales } from "@/features/chat/hooks/useChatNotificacionesGlobales";
import { BirthdayTodayModal } from "@/features/cumpleanos/components/BirthdayTodayModal";

export function DashboardLayoutShell({ children }: { children: ReactNode }) {
  return (
    <NotificationsProvider>
      <ShellContent>{children}</ShellContent>
    </NotificationsProvider>
  );
}

// Componente separado para poder usar useNotifications() DENTRO del provider
function ShellContent({ children }: { children: ReactNode }) {
  const { user } = useLayoutSession();
  useSessionGuard();
  useNotificacionTareas(user?.id);
  useNotificacionJustificaciones(user?.id);
  useNotificacionFacturas(user?.id);
  useNotificacionNoticias(user?.id ? String(user.id) : null);
  useChatPresence(user?.id ?? null);
  useChatNotificacionesGlobales(user?.id ?? null);

  return (
    <SidebarProvider
      style={
        {
          "--sidebar-width": DASHBOARD_SIDEBAR_WIDTH,
          "--sidebar-width-icon": DASHBOARD_SIDEBAR_ICON_WIDTH,
        } as React.CSSProperties
      }
    >
      <TooltipProvider delayDuration={0}>
        <div className="flex h-screen w-full overflow-hidden bg-slate-100 text-slate-950 dark:bg-dark-bg dark:text-slate-50">
          <DashboardSidebar />
          <div className="flex min-w-0 flex-1 flex-col">
            <div className="h-16 shrink-0 md:w-full">
              <DashboardNavbar />
            </div>
            <main className="flex-1 overflow-y-auto no-scrollbar border-t border-slate-200/70 bg-slate-100 dark:border-slate-800 dark:bg-dark-bg">
              {children}
            </main>
          </div>
        </div>
        <BirthdayTodayModal />
      </TooltipProvider>
    </SidebarProvider>
  );
}
