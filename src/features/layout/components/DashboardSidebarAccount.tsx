"use client";

import { LogOut, User } from "lucide-react";
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";

export function DashboardSidebarAccount({
  isCollapsed,
  onProfile,
  onLogout,
}: {
  isCollapsed: boolean;
  onProfile: () => void;
  onLogout: () => void;
}) {
  return (
    <div className="space-y-2 rounded-md border border-slate-200 bg-slate-50 p-2 dark:border-slate-700 dark:bg-slate-900/70">
      {!isCollapsed && (
        <span className="px-2 font-inter text-[10px] font-semibold uppercase tracking-[0.15em] text-slate-500 dark:text-slate-400">
          CUENTA
        </span>
      )}

      <SidebarMenu className="gap-1">
        <SidebarMenuItem>
          <SidebarMenuButton
            onClick={onProfile}
            className={cn(
              "flex h-9 w-full items-center rounded-md text-slate-700 transition-all hover:bg-white hover:text-[#004a99] hover:shadow-sm dark:text-slate-100 dark:hover:bg-slate-800 dark:hover:text-blue-200",
              isCollapsed ? "!justify-center !p-0" : "gap-3 px-3"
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

        <SidebarMenuItem>
          <SidebarMenuButton
            onClick={onLogout}
            className={cn(
              "flex h-9 w-full items-center rounded-md text-slate-700 transition-all hover:bg-red-50 hover:text-red-600 dark:text-slate-100 dark:hover:bg-red-950 dark:hover:text-red-400",
              isCollapsed ? "!justify-center !p-0" : "gap-3 px-3"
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
