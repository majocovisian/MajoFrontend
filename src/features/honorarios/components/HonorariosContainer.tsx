"use client";
import * as React from "react";
import {
  CheckCircle2,
  ClockAlert,
  FileText,
  HandCoins,
  RefreshCcw,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useClock } from "@/hooks/use-clock";
import { useHonorarios } from "../hooks/useHonorarios";
import { HonorariosFilters } from "./HonorariosFilters";
import { HonorariosList } from "./HonorariosList";

export function HonorariosContainer() {
  const {
    recibos,
    allRecibos,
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
    handleUpload,
    removeRecibo,
    downloadAllUploaded,
    downloadSelected,
  } = useHonorarios();

  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const [selectedEmployeeId, setSelectedEmployeeId] = React.useState<
    number | null
  >(null);
  const { formattedTime, formattedDate } = useClock();

  const onFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files && files.length > 0 && selectedEmployeeId !== null) {
      const archivosArray = Array.from(files);
      handleUpload(selectedEmployeeId, archivosArray[0]);
      setSelectedEmployeeId(null);
      event.target.value = "";
    }
  };

  const iniciarSubida = (id: number) => {
    setSelectedEmployeeId(id);
    fileInputRef.current?.click();
  };

  if (isLoading) {
    return (
      <div className="space-y-8 p-8">
        <Skeleton className="h-24 w-full rounded-3xl" />
        <Skeleton className="h-24 w-full rounded-3xl" />
        <Skeleton className="h-100 w-full rounded-3xl" />
      </div>
    );
  }

  return (
    <div className="relative h-auto w-full animate-in fade-in space-y-6 bg-transparent p-4 font-inter duration-500 md:p-8">
      <input
        title="Seleccionar recibo de honorarios"
        aria-label="Subir recibo"
        type="file"
        ref={fileInputRef}
        className="hidden"
        accept=".pdf,image/*"
        multiple
        onChange={onFileChange}
      />

      <header className="flex flex-wrap items-center justify-between gap-4 rounded-md border border-slate-200 bg-white px-5 py-4 text-left shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex min-w-0 items-center gap-4 text-left">
          <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-md bg-[#004a99] text-white shadow-sm md:flex">
            <HandCoins size={22} />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] font-black uppercase tracking-[0.22em] text-[#0061bd] dark:text-blue-300">
              Control mensual de pagos
            </p>
            <h1 className="mt-1 truncate text-2xl font-black uppercase leading-none text-[#004a99] md:text-3xl dark:text-white">
              Recibos por honorarios
            </h1>
            <p className="mt-1 text-sm font-medium text-slate-500 dark:text-slate-300">
              Seguimiento de recibos subidos por empleados, practicantes y
              supervisores.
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

      <div className="grid gap-4 md:grid-cols-4">
        <KpiCard
          title="Empleados"
          value={kpis.total}
          detail="Obligadas este mes"
          icon={<FileText className="h-4 w-4" />}
        />
        <KpiCard
          title="Subidos"
          value={kpis.subidos}
          detail={`${kpis.avance}% de avance`}
          icon={<CheckCircle2 className="h-4 w-4" />}
        />
        <KpiCard
          title="Pendientes"
          value={kpis.pendientes}
          detail="Faltan por subir"
          icon={<ClockAlert className="h-4 w-4" />}
        />
        <KpiCard
          title="Reemplazos"
          value={kpis.reemplazados}
          detail="Recibos reemplazados por el Administrador"
          icon={<RefreshCcw className="h-4 w-4" />}
        />
      </div>

      <HonorariosFilters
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
        onDownloadSelected={downloadSelected}
        allRecibos={allRecibos}
      />

      <HonorariosList
        recibos={recibos}
        onUpload={iniciarSubida}
        onDelete={removeRecibo}
      />
    </div>
  );
}

function KpiCard({
  title,
  value,
  detail,
  icon,
}: {
  title: string;
  value: number;
  detail: string;
  icon: React.ReactNode;
}) {
  return (
    <Card className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center justify-between gap-3">
        <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
          {title}
        </p>
        <div className="text-[#004a99] dark:text-[#5C9DFF]">{icon}</div>
      </div>
      <p className="mt-3 text-3xl font-black leading-none text-slate-950 dark:text-white">
        {value}
      </p>
      <p className="mt-2 text-xs font-bold text-slate-500 dark:text-slate-400">
        {detail}
      </p>
    </Card>
  );
}
