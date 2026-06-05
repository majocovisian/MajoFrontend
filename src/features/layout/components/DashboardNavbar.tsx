"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Building2, Moon, Newspaper, Search, Settings, ShieldCheck, Sun } from "lucide-react";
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

  // 🟢 CONTROL DE HIDRATACIÓN: 
  // Evita que choquen los datos de Rolando Gonzales y Keneth David al cargar la página
  useEffect(() => {
    setMounted(true);
  }, []);

  const currentItem = LAYOUT_NAV_SECTIONS.flatMap((section) => section.items).find(
    (item) => item.href === pathname
  );

  // 1. Estado para controlar la hidratación
  const [isMounted, setIsMounted] = useState(false);

  // 2. Efecto asíncrono para evitar el error del linter
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      setIsMounted(true);
    }, 0);
    return () => clearTimeout(timeoutId);
  }, []);

  // 3. Usuario seguro para evitar discrepancias SSR vs Cliente
  const safeUser = isMounted ? user : null;

  return (
    <nav
      className={cn(
        "fixed right-0 top-0 z-40 flex h-16 w-full items-center justify-between border-b border-white/10 bg-[#004a99] px-3 text-white shadow-lg shadow-slate-950/10 font-inter transition-none md:px-5 dark:bg-[#001a2e]",
        isCollapsed
          ? "md:w-[calc(100%-var(--sidebar-width-icon))] md:transition-all"
          : "md:w-[calc(100%-var(--sidebar-width))] md:transition-all"
      )}
    >
      <div className="flex min-w-0 items-center gap-2 md:gap-3">
        <SidebarTrigger className="h-9 w-9 rounded-md border border-white/10 bg-white/10 text-white shadow-inner hover:bg-white/15 dark:hover:bg-white/20" />

        <div className="hidden min-w-0 items-center gap-3 md:flex">
          <div className="flex h-10 w-10 items-center justify-center rounded-md border border-white/10 bg-white/10 shadow-inner">
            <Building2 size={18} />
          </div>
          <div className="min-w-0">
            <p className="text-[9px] font-black uppercase tracking-[0.22em] text-blue-100/75">
              Panel operativo
            </p>
            <p className="mt-0.5 truncate text-sm font-black uppercase text-white">
              {currentItem?.label ?? "Majo Covisian Group"}
            </p>
          </div>
        </div>

        <div className="hidden h-9 min-w-[280px] items-center gap-2 rounded-md border border-white/10 bg-white/10 px-3 text-blue-100 shadow-inner xl:flex">
          <Search size={15} className="shrink-0" />
          <span className="text-[11px] font-bold uppercase tracking-widest text-blue-100/80">
            Buscar modulo o empleado
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          className="relative hidden h-8 w-14 items-center rounded-full border border-white/10 bg-blue-950/35 p-1 shadow-inner transition-colors sm:flex dark:bg-slate-800"
          aria-label="Cambiar tema"
          title="Cambiar tema"
        >
          <div
            className={cn(
              "absolute flex h-5 w-5 items-center justify-center rounded-full bg-white text-blue-600 shadow-md transition-transform duration-300",
              isLight ? "translate-x-0" : "translate-x-7"
            )}
          >
            {isLight ? <Sun size={12} /> : <Moon size={12} />}
          </div>
          <div className="flex w-full justify-between px-1.5 text-blue-200 dark:text-slate-400">
            <Sun size={12} />
            <Moon size={12} />
          </div>
        </button>

        <div className="flex items-center gap-1 rounded-md border border-white/10 bg-white/10 p-1 shadow-inner">
          <Link
            href="/noticias"
            className="relative flex h-9 w-9 items-center justify-center rounded-md text-white transition-colors hover:bg-white/15 hover:text-blue-100"
            title="Noticias"
            aria-label="Noticias"
          >
            <Newspaper size={18} />
          </Link>

          <DashboardNotificationsPopover />

          {/* Boton Ajustes desactivado temporalmente 
          <button
            type="button"
            className="flex h-9 w-9 items-center justify-center rounded-md text-white transition-colors hover:bg-white/15 hover:text-blue-100"
            title="Ajustes"
            aria-label="Ajustes"
          >
            <Settings size={18} />
          </button>*/}
        </div>

        {/* 4. Bloque del Usuario con validación y Skeleton integrado */}
        <div className="flex min-w-0 items-center gap-2 rounded-md border border-white/10 bg-white/10 px-2 py-1 shadow-inner">
          {safeUser ? (
            <>
              <div className="hidden min-w-0 flex-col items-end lg:flex">
                <span className="flex max-w-36 items-center gap-1 truncate text-xs font-black uppercase leading-none text-white">
                  <ShieldCheck size={13} className="shrink-0 text-blue-100" />
                  {safeUser.roleLabel}
                </span>
                <span className="mt-1 max-w-36 truncate text-[10px] font-bold uppercase tracking-widest text-blue-100/85 dark:text-slate-300">
                  {safeUser.shortName}
                </span>
              </div>
              <Avatar className="h-9 w-9 border-2 border-blue-300/40 shadow-md dark:border-slate-600">
                <AvatarImage src={safeUser.avatarUrl} alt={safeUser.name} />
                <AvatarFallback className="bg-[#004a99]">{safeUser.initials}</AvatarFallback>
              </Avatar>
            </>
          ) : (
            // Esqueleto sutil que se muestra solo durante la hidratación inicial
            <>
              <div className="hidden min-w-0 flex-col items-end gap-1.5 lg:flex">
                <div className="h-3 w-20 animate-pulse rounded bg-white/20" />
                <div className="h-2 w-24 animate-pulse rounded bg-white/20" />
              </div>
              <div className="h-9 w-9 animate-pulse rounded-full bg-white/20" />
            </>
          )}
        </div>

      </div>
    </nav>
  );
}