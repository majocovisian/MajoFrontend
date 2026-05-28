"use client";

import * as React from "react";
import { CheckCircle2, ClockAlert, FileText, RefreshCcw } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useClock } from "@/hooks/use-clock";
import { useFacturas } from "../hooks/useFacturas";
import { FacturasFilters } from "./FacturasFilters";
import { FacturasList } from "./FacturasList";

export function FacturasContainer() {
  const {
    facturas,
    kpis,
    listaMeses,
    listaRoles,
    listaEstados,
    searchTerm,
    setSearchTerm,
    filtroMes,
    setFiltroMes,
    filtroRol,
    setFiltroRol,
    filtroEstado,
    setFiltroEstado,
    isLoading,
    updateFacturaFile,
    removeFactura,
    downloadAllUploaded,
  } = useFacturas();

  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const [selectedId, setSelectedId] = React.useState<number | null>(null);
  const { formattedTime, formattedDate } = useClock();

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
      <div className="space-y-8 p-8">
        <Skeleton className="h-24 w-full rounded-3xl" />
        <Skeleton className="h-24 w-full rounded-3xl" />
        <Skeleton className="h-[400px] w-full rounded-3xl" />
      </div>
    );
  }

  return (
    <div className="relative h-auto w-full animate-in fade-in space-y-6 bg-transparent p-4 font-inter duration-500 md:p-8">
      <input
        title="Seleccionar archivo de factura"
        aria-label="Subir factura"
        type="file"
        ref={fileInputRef}
        className="hidden"
        accept=".pdf,image/*"
        onChange={handleFileChange}
      />

      <header className="flex flex-wrap items-start justify-between gap-4 rounded-3xl border border-slate-200 bg-white px-6 py-5 text-left shadow-sm">
        <div className="space-y-1">
          <p className="text-[10px] font-black uppercase tracking-[0.28em] text-[#0061bd]">Facturación de pagos</p>
          <h1 className="text-3xl font-black uppercase leading-none tracking-tighter text-[#004a99]">Facturas de pago</h1>
          <p className="text-sm font-medium text-slate-500">
            Carga y control de facturas enviadas por administración a cada trabajador.
          </p>
        </div>
        <div className="text-right">
          <p suppressHydrationWarning className="text-3xl font-black leading-none text-[#004a99] tabular-nums">{formattedTime}</p>
          <p className="mt-1 text-[11px] font-bold capitalize text-slate-500">{formattedDate}</p>
        </div>
      </header>

      <div className="grid gap-4 md:grid-cols-4">
        <KpiCard title="Trabajadores" value={kpis.total} detail="en planilla" icon={<FileText className="h-4 w-4" />} />
        <KpiCard title="Facturas subidas" value={kpis.subidas} detail="listas para revisar" icon={<CheckCircle2 className="h-4 w-4" />} />
        <KpiCard title="Pendientes" value={kpis.pendientes} detail="faltan por cargar" icon={<ClockAlert className="h-4 w-4" />} />
        <KpiCard title="Reemplazos" value={kpis.reemplazadas} detail={`S/ ${kpis.montoTotal.toFixed(2)} total`} icon={<RefreshCcw className="h-4 w-4" />} />
      </div>

      <FacturasFilters
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        filtroMes={filtroMes}
        setFiltroMes={setFiltroMes}
        filtroRol={filtroRol}
        setFiltroRol={setFiltroRol}
        filtroEstado={filtroEstado}
        setFiltroEstado={setFiltroEstado}
        listaMeses={listaMeses}
        listaRoles={listaRoles}
        listaEstados={listaEstados}
        onDownloadAll={downloadAllUploaded}
      />

      <FacturasList facturas={facturas} onUpload={iniciarSubida} onDelete={removeFactura} />
    </div>
  );
}

function KpiCard({ title, value, detail, icon }: { title: string; value: number; detail: string; icon: React.ReactNode }) {
  return (
    <Card className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">{title}</p>
        <div className="text-[#004a99]">{icon}</div>
      </div>
      <p className="mt-3 text-3xl font-black leading-none text-slate-950">{value}</p>
      <p className="mt-2 text-xs font-bold text-slate-500">{detail}</p>
    </Card>
  );
}
