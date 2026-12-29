"use client";

import { EtiquetaVendedorVodafone } from "@/components/shared/EtiquetaVendedorVodafone";
import { useState, useEffect } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import type { LayoutUser } from "@/types/layout.types";

export function DashboardSidebarProfile({
  isCollapsed,
  user,
}: {
  isCollapsed: boolean;
  user: LayoutUser | null;
}) {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted || !user) {
    return (
      <div className={cn("py-4 transition-all", isCollapsed && "px-0")}>
        <div
          className={cn(
            "flex items-center gap-3 rounded-md border border-slate-200 bg-slate-50 p-3 shadow-sm dark:border-slate-700 dark:bg-slate-900/70 animate-pulse",
            isCollapsed &&
              "justify-center border-transparent bg-transparent p-0 shadow-none",
          )}
        >
          <div className="h-10 w-10 shrink-0 rounded-full bg-slate-200 dark:bg-slate-800" />
          {!isCollapsed && (
            <div className="min-w-0 flex-1 overflow-hidden space-y-2">
              <div className="h-3 w-24 rounded-md bg-slate-200 dark:bg-slate-800" />
              <div className="h-2 w-16 rounded-md bg-slate-200 dark:bg-slate-800" />
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className={cn("py-4 transition-all", isCollapsed && "px-0")}>
      <div
        className={cn(
          "flex items-center gap-3 rounded-md border border-slate-200 bg-slate-50 p-3 shadow-sm dark:border-slate-700 dark:bg-slate-900/70",
          isCollapsed &&
            "justify-center border-transparent bg-transparent p-0 shadow-none",
        )}
      >
        <Avatar className="h-10 w-10 shrink-0 border-2 border-[#004a99]/20 shadow-sm dark:border-blue-400/20">
          <AvatarImage src={user.avatarUrl} alt={user.name} />
          <AvatarFallback className="bg-[#004a99] text-white">
            {user.initials}
          </AvatarFallback>
        </Avatar>

        {!isCollapsed && (
          <div className="min-w-0 overflow-hidden">
            <span className="block truncate text-[13px] font-black leading-none text-slate-900 dark:text-white">
              {user.shortName}
            </span>
            <EtiquetaVendedorVodafone id={user.id} className="mt-1 max-w-full gap-0.5 px-1 text-[8px] tracking-normal" />
            <span className="mt-1 block truncate text-[10px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
              {user.roleLabel}
            </span>
            <span className="mt-2 inline-flex rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[9px] font-black uppercase tracking-widest text-emerald-700 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-300">
              Activo
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
