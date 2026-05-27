"use client";

import Image from "next/image";
import { cn } from "@/lib/utils";

export function DashboardSidebarBrand({
  isCollapsed,
}: {
  isCollapsed: boolean;
}) {
  return (
    <div
      className={cn(
        "relative flex items-center gap-3 transition-all duration-300",
        isCollapsed ? "justify-center px-2 py-4" : "px-4 py-4"
      )}
    >
      <span className="absolute inset-x-0 top-0 h-1 bg-[#004a99]" />
      {isCollapsed ? (
        <div className="relative h-9 w-10 shrink-0 rounded-md border border-slate-200 bg-white p-1 shadow-sm dark:border-slate-700 dark:bg-slate-900">
          <Image
            src="/images/logo-icono.png"
            alt="Majo Icono"
            fill
            sizes="40px"
            className="object-contain dark:brightness-150"
            priority
          />
        </div>
      ) : (
        <div className="flex min-w-0 flex-1 items-center justify-between gap-3">
          <div className="relative h-12 w-full max-w-[150px]">
            <Image
              src="/images/logo-completo.png"
              alt="Majo Covisian Group Logo"
              fill
              sizes="150px"
              className="object-contain object-left dark:brightness-125"
              priority
            />
          </div>
          <span className="rounded-md border border-[#004a99]/15 bg-[#004a99]/10 px-2 py-1 text-[9px] font-black uppercase tracking-widest text-[#004a99] dark:border-blue-400/20 dark:bg-blue-400/10 dark:text-blue-200">
            HR
          </span>
        </div>
      )}
    </div>
  );
}
