"use client";

import * as React from "react";
import { DownloadCloud } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useFacturas } from "../hooks/useFacturas";
import { FacturasFilters } from "./FacturasFilters";
import { FacturasList } from "./FacturasList";

export function FacturasContainer() {
  const {
    facturas,
    listaNombres,
    filtroEmpleado,
    setFiltroEmpleado,
    isLoading,
    updateFacturaFile,
    removeFactura
  } = useFacturas();

  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const [selectedId, setSelectedId] = React.useState<number | null>(null);
  const [currentTime, setCurrentTime] = React.useState(new Date());

  React.useEffect(() => {
    const clock = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(clock);
  }, []);

  const formattedTime = currentTime.toLocaleTimeString("es-PE", { hour: "2-digit", minute: "2-digit", hour12: true });
  const formattedDate = currentTime.toLocaleDateString("es-PE", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && selectedId !== null) {
      updateFacturaFile(selectedId, file);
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
        <Skeleton className="h-12 w-[300px] mx-auto rounded-2xl" />
        <Skeleton className="h-[400px] w-full rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="relative h-auto w-full font-inter p-4 md:p-8 space-y-8 bg-transparent animate-in fade-in duration-500">
      <input title="Seleccionar archivo de factura" aria-label="Subir factura" type="file" ref={fileInputRef} className="hidden" accept=".pdf,image/*" onChange={handleFileChange} />

      <div className="relative z-10 space-y-8 flex flex-col w-full pb-10">
        
        {/* HEADER */}
        <header className="flex flex-wrap justify-between items-start gap-4 pb-4 border-b border-slate-200 text-left">
          <div className="space-y-1">
            <h1 className="text-3xl font-black tracking-tighter uppercase text-[#004a99] leading-none">Facturación de Planilla</h1>
            <p className="text-sm text-slate-500 font-medium">Pagos y comprobantes de personal — <span className="font-black text-[#0061bd]">MAJO COVISIAN</span></p>
          </div>
          
          <div className="flex items-center gap-4">
            <Button className="bg-[#004a99] hover:bg-[#003366] text-white gap-2 font-[1000] uppercase text-[10px] h-12 px-6 rounded-2xl shadow-lg transition-transform active:scale-95">
              <DownloadCloud size={18} /> Descarga Masiva
            </Button>
            <div className="text-right border-l pl-4 border-slate-200">
              <p suppressHydrationWarning className="text-3xl font-black text-[#004a99] leading-none tabular-nums">{formattedTime}</p>
              <p className="text-[11px] font-bold text-black mt-1 uppercase">{formattedDate}</p>
            </div>
          </div>
        </header>

        {/* FILTROS */}
        <FacturasFilters 
          filtroEmpleado={filtroEmpleado} 
          setFiltroEmpleado={setFiltroEmpleado} 
          listaNombres={listaNombres} 
        />

        {/* LISTA */}
        <FacturasList 
          facturas={facturas} 
          onUpload={iniciarSubida} 
          onDelete={removeFactura} 
        />
      </div>
    </div>
  );
}
