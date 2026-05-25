"use client";

import * as React from "react";
import { useHonorarios } from "../hooks/useHonorarios";
import { HonorariosFilters } from "./HonorariosFilters";
import { HonorariosList } from "./HonorariosList";
import { Skeleton } from "@/components/ui/skeleton";

export function HonorariosContainer() {
  const {
    recibos,
    listaEmpleados,
    listaMeses,
    filtroEmpleado,
    setFiltroEmpleado,
    filtroMes,
    setFiltroMes,
    isLoading,
    handleUpload,
    removeRecibo
  } = useHonorarios();

  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const [selectedId, setSelectedId] = React.useState<number | null>(null);
  const [currentTime, setCurrentTime] = React.useState(new Date());

  React.useEffect(() => {
    const clock = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(clock);
  }, []);

  const formattedTime = currentTime.toLocaleTimeString("es-PE", { hour: "2-digit", minute: "2-digit", hour12: true });
  const formattedDate = currentTime.toLocaleDateString("es-PE", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

  const onFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && selectedId !== null) {
      handleUpload(selectedId, file);
      setSelectedId(null);
      event.target.value = "";
    }
  };

  const iniciarSubida = (id: number) => {
    setSelectedId(id);
    fileInputRef.current?.click();
  };

  if (isLoading) {
    return (
      <div className="p-8 space-y-8">
        <Skeleton className="h-16 w-full rounded-2xl" />
        <Skeleton className="h-12 w-[400px] mx-auto rounded-2xl" />
        <Skeleton className="h-[400px] w-full rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="relative h-auto w-full font-inter p-4 md:p-8 space-y-8 bg-transparent animate-in fade-in duration-500">
      <input title="Seleccionar recibo de honorarios" aria-label="Subir recibo" type="file" ref={fileInputRef} className="hidden" accept=".pdf,image/*" onChange={onFileChange} />

      <div className="relative z-10 space-y-8 flex flex-col w-full pb-10">

        {/* HEADER */}
        <header className="flex flex-wrap justify-between items-start gap-4 pb-4 border-b border-slate-200 text-left">
          <div className="space-y-1 text-left">
            <h1 className="text-3xl font-black tracking-tighter uppercase text-[#004a99] leading-none">Recibos por Honorarios</h1>
            <p className="text-sm text-slate-500 font-medium">Gestión y verificación de pagos — <span className="font-black text-[#0061bd]">Keneth David</span></p>
          </div>
          <div className="text-right">
            <p className="text-3xl font-black text-[#004a99] leading-none tabular-nums">{formattedTime}</p>
            <p className="text-[11px] font-bold text-black mt-1 capitalize">{formattedDate}</p>
          </div>
        </header>

        {/* FILTROS */}
        <HonorariosFilters 
          filtroEmpleado={filtroEmpleado} 
          setFiltroEmpleado={setFiltroEmpleado} 
          filtroMes={filtroMes} 
          setFiltroMes={setFiltroMes} 
          listaEmpleados={listaEmpleados} 
          listaMeses={listaMeses} 
        />

        {/* LISTA */}
        <HonorariosList 
          recibos={recibos} 
          onUpload={iniciarSubida} 
          onDelete={removeRecibo} 
        />
      </div>
    </div>
  );
}
