"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Building2,
  Moon,
  Newspaper,
  Search,
  ShieldCheck,
  Sun,
} from "lucide-react";
import { useTheme } from "next-themes";
import { usePathname } from "next/navigation";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { SidebarTrigger, useSidebar } from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";
import { LAYOUT_NAV_SECTIONS } from "../constants/layout.constants";
import { useLayoutSession } from "../hooks/useLayoutSession";
import { DashboardNotificationsPopover } from "./DashboardNotificationsPopover";

export function DashboardNavbar() {
  const { theme, setTheme } = useTheme();
  const { state } = useSidebar();
  const { user } = useLayoutSession();
  const pathname = usePathname();
  const isCollapsed = state === "collapsed";
  const isLight = theme !== "dark";

  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const currentItem = LAYOUT_NAV_SECTIONS.flatMap(
    (section) => section.items,
  ).find((item) => item.href === pathname);

  // Evita que el usuario se renderice hasta que esté montado para evitar mismatches
  const safeUser = mounted ? user : null;

  return (
    <nav
      className={cn(
        "fixed right-0 top-0 z-40 flex h-16 w-full items-center justify-between border-b border-slate-200 bg-sidebar px-3 text-slate-900 shadow-lg shadow-slate-950/5 font-inter transition-none md:px-5 dark:border-slate-700 dark:text-white",
        isCollapsed
          ? "md:w-[calc(100%-var(--sidebar-width-icon))] md:transition-all"
          : "md:w-[calc(100%-var(--sidebar-width))] md:transition-all",
      )}
    >
      <div className="flex min-w-0 items-center gap-2 md:gap-3">
        <SidebarTrigger className="h-9 w-9 rounded-md border border-slate-200 bg-slate-100 text-slate-700 shadow-inner hover:bg-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:hover:bg-slate-700" />

        <div className="hidden min-w-0 items-center gap-3 md:flex">
          <div className="flex h-10 w-10 items-center justify-center rounded-md border border-slate-200 bg-slate-100 text-[#004a99] shadow-inner dark:border-slate-700 dark:bg-slate-800 dark:text-white">
            <Building2 size={18} />
          </div>
          <div className="min-w-0">
            <p className="text-[9px] font-black uppercase tracking-[0.22em] text-slate-500 dark:text-slate-400">
              Panel operativo
            </p>
            <p className="mt-0.5 truncate text-sm font-black uppercase text-slate-900 dark:text-white">
              {currentItem?.label ?? "Majo Covisian Group"}
            </p>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2">
        {/* ✅ CORRECCIÓN DE HIDRATACIÓN: Placeholder estático hasta que 'mounted' sea true */}
        <button
          type="button"
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          className="relative hidden h-8 w-14 items-center rounded-full border border-slate-200 bg-slate-100 p-1 shadow-inner transition-colors sm:flex dark:border-slate-700 dark:bg-slate-800"
          aria-label="Cambiar tema"
          title="Cambiar tema"
        >
          <div className="flex w-full justify-between px-1.5 text-slate-400 dark:text-white">
            <Sun size={12} />
            <Moon size={12} />
          </div>

          {!mounted ? (
            // Este placeholder se renderiza en el servidor Y en el primer pintado del cliente (coinciden = sin error)
            <div className="absolute flex h-5 w-5 items-center justify-center rounded-full bg-white text-[#004a99] shadow-md transition-transform duration-300 translate-x-0 dark:bg-slate-900 dark:text-white">
              <Sun size={12} className="opacity-50" />
            </div>
          ) : (
            // Una vez montado, se muestra el estado real del tema
            <div
              className={cn(
                "absolute flex h-5 w-5 items-center justify-center rounded-full bg-white text-[#004a99] shadow-md transition-transform duration-300 dark:bg-slate-900 dark:text-white",
                isLight ? "translate-x-0" : "translate-x-7",
              )}
            >
              {isLight ? <Sun size={12} /> : <Moon size={12} />}
            </div>
          )}
        </button>

        <div className="flex items-center gap-1 rounded-md border border-slate-200 bg-slate-100 p-1 shadow-inner dark:border-slate-700 dark:bg-slate-800">
          <Link
            href="/noticias"
            className="relative flex h-9 w-9 items-center justify-center rounded-md text-slate-600 transition-colors hover:bg-slate-200 hover:text-[#004a99] dark:text-white dark:hover:bg-slate-700 dark:hover:text-blue-200"
            title="Noticias"
            aria-label="Noticias"
          >
            <Newspaper size={18} />
          </Link>

          <DashboardNotificationsPopover />
        </div>

        <div className="flex min-w-0 items-center gap-2 rounded-md border border-slate-200 bg-slate-100 px-2 py-1 shadow-inner dark:border-slate-700 dark:bg-slate-800">
          {safeUser ? (
            <>
              <div className="hidden min-w-0 flex-col items-end lg:flex">
                <span className="flex max-w-36 items-center gap-1 truncate text-xs font-black uppercase leading-none text-slate-900 dark:text-white">
                  <ShieldCheck size={13} className="shrink-0 text-[#004a99] dark:text-white" />
                  {safeUser.roleLabel}
                </span>
                <span className="mt-1 max-w-36 truncate text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">
                  {safeUser.shortName}
                </span>
              </div>
              <Avatar className="h-9 w-9 border-2 border-slate-200 shadow-md dark:border-slate-600">
                <AvatarImage src={safeUser.avatarUrl} alt={safeUser.name} />
                <AvatarFallback className="bg-[#004a99] text-[10px] font-bold text-white">
                  {safeUser.initials}
                </AvatarFallback>
              </Avatar>
            </>
          ) : (
            <>
              <div className="hidden min-w-0 flex-col items-end gap-1.5 lg:flex">
                <div className="h-3 w-20 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
                <div className="h-2 w-24 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
              </div>
              <div className="h-9 w-9 animate-pulse rounded-full bg-slate-200 dark:bg-slate-700" />
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
