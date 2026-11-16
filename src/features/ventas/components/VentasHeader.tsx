"use client";

import { LineChart } from "lucide-react";
import { useClock } from "@/features/dashboard/hooks/useClock";

type VentasHeaderProps = {
  title: string;
  badge: string;
  description: string;
};

export function VentasHeader({ title, badge, description }: VentasHeaderProps) {
  const { formattedTime, formattedDate } = useClock();

  return (
    <header className="flex flex-wrap items-center justify-between gap-4 rounded-md border border-slate-200 bg-white px-5 py-4 text-left shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex min-w-0 items-center gap-4">
        <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-md bg-[#004a99] text-white shadow-sm md:flex">
          <LineChart size={22} />
        </div>
        <div className="min-w-0">
          <p className="text-[10px] font-black uppercase tracking-[0.22em] text-[#0061bd] dark:text-blue-300">
            Gestión de ventas
          </p>
          <div className="mt-1 flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-black uppercase leading-none text-[#004a99] md:text-3xl dark:text-white">
              {title}
            </h1>
            <span className="rounded-full border border-[#004a99]/20 bg-[#004a99]/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-[#004a99] dark:border-blue-300/20 dark:bg-blue-300/10 dark:text-blue-200">
              {badge}
            </span>
          </div>
          <p className="mt-1 text-sm font-medium text-slate-500 dark:text-slate-300">{description}</p>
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
  );
}
