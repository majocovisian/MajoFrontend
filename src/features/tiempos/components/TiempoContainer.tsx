"use client";
import { useState } from "react";
import { CalendarClock, Settings, Snowflake } from "lucide-react";
import { useClock } from "@/hooks/use-clock";
import { HorariosTab } from "./HorariosTab";
import { FeriadosTab } from "./FeriadosTab";

type Tab = "horarios" | "feriados" | "configuracion";

const TABS: { id: Tab; label: string; icon: any }[] = [
  { id: "horarios", label: "Horarios", icon: CalendarClock },
  { id: "feriados", label: "Feriados", icon: Snowflake },
  { id: "configuracion", label: "Configuración", icon: Settings },
];

export function TiempoContainer() {
  const { formattedTime, formattedDate } = useClock();
  const [tab, setTab] = useState<Tab>("horarios");

  return (
    <div className="relative h-auto w-full animate-in fade-in space-y-6 bg-transparent p-4 font-inter duration-500 md:p-8">
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-md border border-slate-200 bg-white px-5 py-4 text-left shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex min-w-0 items-center gap-4 text-left">
          <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-md bg-[#004a99] text-white shadow-sm md:flex dark:bg-blue-600">
            <CalendarClock size={22} />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] font-black uppercase tracking-[0.22em] text-[#0061bd] dark:text-blue-400">
              Control de tiempos
            </p>
            <h1 className="mt-1 truncate text-2xl font-black uppercase leading-none text-[#004a99] md:text-3xl dark:text-white">
              Gestión de horarios
            </h1>
            <p className="mt-1 text-sm font-medium text-slate-500 dark:text-slate-400">
              Crea, visualiza y administra los turnos de trabajo en tiempo real.
            </p>
          </div>
        </div>
        <div className="text-right">
          <p
            suppressHydrationWarning
            className="text-2xl font-black leading-none text-[#004a99] tabular-nums md:text-3xl dark:text-white"
          >
            {formattedTime}
          </p>
          <p
            suppressHydrationWarning
            className="mt-1 text-[11px] font-bold capitalize text-slate-500 dark:text-slate-300"
          >
            {formattedDate}
          </p>
        </div>
      </header>

      <div className="flex flex-col gap-6 lg:flex-row">
        <aside className="w-full shrink-0 lg:w-56">
          <nav className="divide-y divide-slate-200 overflow-hidden rounded-md border border-slate-200 bg-white shadow-sm dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
            {TABS.map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`flex w-full items-center gap-3 px-4 py-3 text-xs font-black uppercase tracking-widest transition-colors ${
                  tab === t.id
                    ? "bg-[#004a99] text-white"
                    : "text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800"
                }`}
              >
                <t.icon size={16} />
                {t.label}
              </button>
            ))}
          </nav>
        </aside>

        <div className="min-w-0 flex-1">
          {tab === "horarios" && <HorariosTab />}
          {tab === "feriados" && <FeriadosTab />}
          {tab === "configuracion" && (
            <div className="rounded-md border border-dashed border-slate-300 p-10 text-center text-sm font-bold text-slate-500 dark:border-slate-700 dark:text-slate-400">
              Configuración de tiempos y tolerancias — próximamente
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
