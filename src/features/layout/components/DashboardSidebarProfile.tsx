"use client";

import { useEffect, useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import type { LayoutUser } from "../types/layout.types";

export function DashboardSidebarProfile({
  isCollapsed,
  user,
}: {
  isCollapsed: boolean;
  user: LayoutUser;
}) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <div className={cn("py-4 transition-all", isCollapsed && "px-0")}>
      <div
        className={cn(
          "flex items-center gap-3 rounded-md border border-slate-200 bg-slate-50 p-3 shadow-sm dark:border-slate-700 dark:bg-slate-900/70",
          isCollapsed && "justify-center border-transparent bg-transparent p-0 shadow-none"
        )}
      >
        <Avatar className="h-10 w-10 shrink-0 border-2 border-[#004a99]/20 shadow-sm dark:border-blue-400/20">
          <AvatarImage src={user.avatarUrl} alt={user.name} />
          <AvatarFallback className="bg-[#004a99] text-white">
            {/* 🟢 Si no se ha montado, muestra un indicador neutro para que coincida con el servidor */}
            {!mounted ? "--" : user.initials}
          </AvatarFallback>
        </Avatar>
        
        {/* 🟢 Protegemos todo el bloque de texto dinámico con la validación de montado */}
        {!isCollapsed && mounted && (
          <div className="min-w-0 overflow-hidden">
            <span className="block truncate text-[13px] font-black leading-none text-slate-900 dark:text-white">
              {user.shortName}
            </span>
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