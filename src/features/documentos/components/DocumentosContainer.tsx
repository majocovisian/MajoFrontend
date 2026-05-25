"use client";

import * as React from "react";
import { useDocumentos } from "../hooks/useDocumentos";
import { DocumentosFilters } from "./DocumentosFilters";
import { DocumentosList } from "./DocumentosList";
import { DocumentosUploadModal } from "./DocumentosUploadModal";
import { Skeleton } from "@/components/ui/skeleton";

export function DocumentosContainer() {
  const {
    documentos,
    filtroMes,
    setFiltroMes,
    filtroSupervisor,
    setFiltroSupervisor,
    isLoading,
    removeDocumento,
    addDocumento
  } = useDocumentos();

  const [currentTime, setCurrentTime] = React.useState(new Date());

  React.useEffect(() => {
    const clock = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(clock);
  }, []);

  const formattedTime = currentTime.toLocaleTimeString("es-PE", { hour: "2-digit", minute: "2-digit", hour12: true });
  const formattedDate = currentTime.toLocaleDateString("es-PE", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

  if (isLoading) {
    return (
      <div className="p-8 space-y-8">
        <Skeleton className="h-16 w-full rounded-2xl" />
        <Skeleton className="h-24 w-full rounded-2xl" />
        <Skeleton className="h-[400px] w-full rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="relative h-auto w-full font-inter p-4 md:p-8 space-y-8 bg-transparent animate-in fade-in duration-500">
      
      <div className="relative z-10 space-y-8 flex flex-col w-full pb-10">

        {/* HEADER */}
        <header className="flex flex-wrap justify-between items-start gap-4 pb-4 border-b border-slate-200 text-left">
          <div className="space-y-1">
            <h1 className="text-3xl font-black tracking-tighter uppercase text-[#004a99] leading-none">Gestión de Documentos</h1>
            <p className="text-sm text-slate-500 font-medium">Panel administrativo de archivos — <span className="font-black text-[#0061bd]">Keneth David</span></p>
          </div>
          <div className="text-right">
            <p suppressHydrationWarning className="text-3xl font-black text-[#004a99] leading-none tabular-nums">{formattedTime}</p>
            <p className="text-[11px] font-bold text-black mt-1 capitalize">{formattedDate}</p>
          </div>
        </header>

        {/* ACCION SUBIR */}
        <div className="w-full flex justify-end">
          <DocumentosUploadModal onSuccess={addDocumento} />
        </div>

        {/* FILTROS */}
        <DocumentosFilters 
          filtroMes={filtroMes} 
          setFiltroMes={setFiltroMes} 
          filtroSupervisor={filtroSupervisor} 
          setFiltroSupervisor={setFiltroSupervisor} 
        />

        {/* LISTA */}
        <div className="w-full mt-4">
          <DocumentosList documentos={documentos} onDelete={removeDocumento} />
        </div>
      </div>
    </div>
  );
}
