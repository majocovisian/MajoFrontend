// src/features/exportar/components/ExportarContainer.tsx
"use client";
import * as React from "react";
import { useExportar } from "../hooks/useExportar";
import { ExportarCard } from "./ExportarCard";
import { ExportarProgressModal } from "./ExportarProgressModal";
import { Download } from "lucide-react";

const NOOP = () => { };

// ✅✅ Reloj aislado: solo ESTE componente re-renderiza cada segundo
function RelojHeader() {
  const [now, setNow] = React.useState(() => new Date());

  React.useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const formattedTime = now
    .toLocaleTimeString("es-PE", { hour: "2-digit", minute: "2-digit", hour12: true })
    .replace("a. m.", "AM")
    .replace("p. m.", "PM");

  const formattedDate = now.toLocaleDateString("es-PE", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="text-right">
      <p className="text-2xl font-black leading-none text-[#004a99] tabular-nums md:text-3xl dark:text-white">
        {formattedTime}
      </p>
      <p className="mt-1 text-[11px] font-bold capitalize text-slate-500 dark:text-slate-300">
        {formattedDate}
      </p>
    </div>
  );
}

export function ExportarContainer() {
  const {
    isExporting,
    progress,
    tipoReporte,
    exportarDiario,
    exportarMensual,
    exportarVentas,
    exportarPracticantes, // ✅ del hook (SIN stub local)
  } = useExportar();

  return (
    <div className="relative h-auto w-full font-inter p-4 md:p-8 space-y-8 bg-transparent text-slate-900 dark:text-slate-200 animate-in fade-in duration-500">
      <div className="relative z-10 space-y-8 flex flex-col w-full pb-10">
        {/* ── HEADER ─ */}
        <header className="flex flex-wrap items-center justify-between gap-4 rounded-md border border-slate-200 bg-white px-5 py-4 text-left shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex min-w-0 items-center gap-4 text-left">
            <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-md bg-[#004a99] text-white shadow-sm md:flex">
              <Download size={22} />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-black uppercase tracking-[0.22em] text-[#0061bd] dark:text-blue-300">
                Gestión de datos
              </p>
              <h1 className="mt-1 truncate text-2xl font-black uppercase leading-none text-[#004a99] md:text-3xl dark:text-white">
                Exportar Reportes
              </h1>
              <p className="mt-1 text-sm font-medium text-slate-500 dark:text-slate-300">
                Descarga de registros en Excel
              </p>
            </div>
          </div>
          <RelojHeader />
        </header>

        {/* CARD CENTRAL */}
        <div className="flex justify-center w-full">
          <div className="w-full max-w-5xl">
            <ExportarCard
              onExportDiario={exportarDiario}
              onExportMensual={exportarMensual}
              onExportVentas={exportarVentas}
              onExportPracticantes={exportarPracticantes}
              isExporting={isExporting}
            />
          </div>
        </div>
      </div>

      {/* MODAL DE PROGRESO */}
      <ExportarProgressModal
        isOpen={isExporting}
        onOpenChange={NOOP}
        progress={progress}
        tipoReporte={tipoReporte}
      />
    </div>
  );
}