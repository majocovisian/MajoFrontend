"use client";

import { Database } from "lucide-react";
import { useClock } from "@/features/dashboard/hooks/useClock";
import { useLayoutSession } from "@/features/layout/hooks/useLayoutSession";
import { canAccessPath } from "@/lib/route-access";
import { BasesUpload } from "./BasesUpload";

export function BasesContainer() {
  const { role, user } = useLayoutSession();
  const { formattedTime, formattedDate } = useClock();

  if (!canAccessPath(role, "/bases", user?.cargo)) return null;

  return (
    <div className="w-full h-full space-y-6 bg-transparent p-6">
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-md border border-slate-200 bg-white px-5 py-4 text-left shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex min-w-0 items-center gap-4">
          <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-md bg-[#004a99] text-white shadow-sm md:flex">
            <Database size={22} />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] font-black uppercase tracking-[0.22em] text-[#0061bd] dark:text-blue-300">
              Control operativo
            </p>
            <h1 className="mt-1 text-2xl font-black uppercase leading-none text-[#004a99] md:text-3xl dark:text-white">
              Gestión de bases
            </h1>
            <p className="mt-1 text-sm font-medium text-slate-500 dark:text-slate-300">
              Panel de administración y control de bases de datos de clientes
            </p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-2xl font-black leading-none text-[#004a99] tabular-nums md:text-3xl dark:text-white">
            {formattedTime}
          </p>
          <p className="mt-1 text-[11px] font-bold capitalize text-slate-500 dark:text-slate-400">
            {formattedDate}
          </p>
        </div>
      </header>

      <BasesUpload />
    </div>
  );
}
