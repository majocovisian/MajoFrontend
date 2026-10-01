"use client";

import { LogOut, MessageSquare, User } from "lucide-react";
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";
import { usePathname } from "next/navigation";

export function DashboardSidebarAccount({
  isCollapsed,
  onProfile,
  onChat,
  onLogout,
}: {
  isCollapsed: boolean;
  onProfile: () => void;
  onChat: () => void;
  onLogout: () => void;
}) {
  const enChat = usePathname() === "/chat";

  return (
    <div
      className={cn(
        "transition-all duration-300",
        isCollapsed
          ? "flex flex-col items-center gap-2 p-0 border-none bg-transparent shadow-none"
          : "space-y-2 rounded-md border border-slate-200 bg-slate-50 p-2 dark:border-slate-700 dark:bg-slate-900/70"
      )}
    >
      {!isCollapsed && (
        <span className="px-2 font-inter text-[10px] font-semibold uppercase tracking-[0.15em] text-slate-500 dark:text-slate-400">
          CUENTA
        </span>
      )}

      <SidebarMenu className={cn("gap-1.5", isCollapsed && "items-center")}>
        <SidebarMenuItem className={cn(isCollapsed && "flex justify-center w-full")}>
          <SidebarMenuButton
            onClick={onChat}
            isActive={enChat}
            tooltip={isCollapsed ? "Chat Interno" : undefined}
            className={cn(
              "flex h-9 items-center rounded-md text-slate-700 transition-all hover:bg-white hover:text-[#004a99] hover:shadow-sm dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-blue-100",
              isCollapsed ? "h-9 w-9 justify-center p-0" : "w-full gap-3 px-3"
            )}
          >
            <MessageSquare size={18} className="shrink-0" />
            {!isCollapsed && (
              <span className="font-inter text-[10px] font-bold uppercase">
                CHAT
              </span>
            )}
          </SidebarMenuButton>
        </SidebarMenuItem>

        <SidebarMenuItem className={cn(isCollapsed && "flex justify-center w-full")}>
          <SidebarMenuButton
            onClick={onProfile}
            tooltip={isCollapsed ? "Mi Perfil" : undefined}
            className={cn(
              "flex h-9 items-center rounded-md text-slate-700 transition-all hover:bg-white hover:text-[#004a99] hover:shadow-sm dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-blue-100",
              isCollapsed ? "h-9 w-9 justify-center p-0" : "w-full gap-3 px-3"
            )}
          >
            <User size={18} className="shrink-0" />
            {!isCollapsed && (
              <span className="font-inter text-[10px] font-bold uppercase">
                MI PERFIL
              </span>
            )}
          </SidebarMenuButton>
        </SidebarMenuItem>

        <SidebarMenuItem className={cn(isCollapsed && "flex justify-center w-full")}>
          <SidebarMenuButton
            onClick={onLogout}
            tooltip={isCollapsed ? "Cerrar sesión" : undefined}
            className={cn(
              "flex h-9 items-center rounded-md text-slate-700 transition-all hover:bg-red-50 hover:text-red-600 dark:text-slate-300 dark:hover:bg-red-950 dark:hover:text-red-300",
              isCollapsed ? "h-9 w-9 justify-center p-0" : "w-full gap-3 px-3"
            )}
          >
            <LogOut size={18} className="shrink-0" />
            {!isCollapsed && (
              <span className="font-inter text-[10px] font-bold uppercase">
                CERRAR SESION
              </span>
            )}
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
    </div>
  );
}
