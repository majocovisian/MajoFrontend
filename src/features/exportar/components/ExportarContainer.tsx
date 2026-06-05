"use client";

import * as React from "react";
import { useExportar } from "../hooks/useExportar";
import { ExportarCard } from "./ExportarCard";
import { ExportarProgressModal } from "./ExportarProgressModal";

export function ExportarContainer() {
  const { isExporting, progress, exportarExcel } = useExportar();
  const [currentTime, setCurrentTime] = React.useState(new Date());

  React.useEffect(() => {
    const clock = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(clock);
  }, []);

  const formattedTime = currentTime.toLocaleTimeString("es-PE", { hour: "2-digit", minute: "2-digit", hour12: true });
  const formattedDate = currentTime.toLocaleDateString("es-PE", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

  return (
    <div className="relative h-auto w-full font-inter p-4 md:p-8 space-y-8 bg-transparent animate-in fade-in duration-500">
      
      <div className="relative z-10 space-y-8 flex flex-col w-full pb-10">

        {/* HEADER */}
        <header className="flex flex-wrap justify-between items-start gap-4 pb-4 border-b border-slate-200 text-left">
          <div className="space-y-1">
            <h1 className="text-3xl font-black tracking-tighter uppercase text-[#004a99] leading-none">Exportar Reportes</h1>
            <p className="text-sm text-slate-500 font-medium">Descarga de registros en Excel — <span className="font-black text-[#0061bd]">Keneth David</span></p>
          </div>
          <div className="text-right">
            <p suppressHydrationWarning className="text-3xl font-black text-[#004a99] leading-none tabular-nums">{formattedTime}</p>
            <p className="text-[11px] font-bold text-black mt-1 capitalize">{formattedDate}</p>
          </div>
        </header>

        {/* CARD CENTRAL */}
        <div className="flex justify-center w-full">
          <div className="w-full max-w-4xl">
            <ExportarCard onExport={exportarExcel} isExporting={isExporting} />
          </div>
        </div>
      </div>

      {/* MODAL DE PROGRESO */}
      <ExportarProgressModal 
        isOpen={isExporting} 
        onOpenChange={() => {}} 
        progress={progress} 
      />
    </div>
  );
}
