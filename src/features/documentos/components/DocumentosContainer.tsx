"use client";

import * as React from "react";
import { FileText, FolderOpen, Send, UserCircle, UsersRound } from "lucide-react";
import { useDocumentos } from "../hooks/useDocumentos";
import { DocumentosFilters } from "./DocumentosFilters";
import { DocumentosList } from "./DocumentosList";
import { DocumentosUploadModal } from "./DocumentosUploadModal";
import { Skeleton } from "@/components/ui/skeleton";
import { Card } from "@/components/ui/card";
import { useClock } from "@/hooks/use-clock";
import { useClientRole } from "@/features/layout/hooks/useClientRole";

export function DocumentosContainer() {
  const {
    documentos,
    equiposDestino,
    kpis,
    filtroMes,
    setFiltroMes,
    filtroSupervisor,
    setFiltroSupervisor,
    filtroOrigen,
    setFiltroOrigen,
    isLoading,
    allDocumentos,
    removeDocumento,
    addDocumento,
  } = useDocumentos();

  const { formattedTime, formattedDate } = useClock();
  const role = useClientRole();
  const canUpload = role === "supervisor";
  const supervisores = Array.from(
    new Map(allDocumentos.map((doc) => [doc.supervisorId, { id: doc.supervisorId, nombre: doc.supervisor }])).values(),
  ).filter((supervisor) => supervisor.id);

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
    <div className="relative h-auto w-full animate-in fade-in space-y-6 bg-transparent p-4 font-inter duration-500 md:p-8">
      <div className="relative z-10 flex w-full flex-col space-y-6 pb-10">
        {/* ── HEADER ── */}
        <header className="flex flex-wrap items-center justify-between gap-4 rounded-md border border-slate-200 bg-white px-5 py-4 text-left shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex min-w-0 items-center gap-4 text-left">
            <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-md bg-[#004a99] text-white shadow-sm md:flex">
              <FolderOpen size={22} />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-black uppercase tracking-[0.22em] text-[#0061bd] dark:text-blue-300">
                Gestión documental
              </p>
              <h1 className="mt-1 truncate text-2xl font-black uppercase leading-none text-[#004a99] md:text-3xl dark:text-white">
                Documentos y archivos
              </h1>
              <p className="mt-1 text-sm font-medium text-slate-500 dark:text-slate-300">
                Distribuye archivos por equipo y supervisa lo que los
                supervisores envían a sus empleados.
              </p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-2xl font-black leading-none text-[#004a99] tabular-nums md:text-3xl dark:text-white">
              {formattedTime}
            </p>
            <p className="mt-1 text-[11px] font-bold capitalize text-slate-500 dark:text-slate-300">
              {formattedDate}
            </p>
          </div>
        </header>

        <div className="grid gap-4 md:grid-cols-4">
          <KpiCard
            title="Archivos"
            value={kpis.total}
            icon={<FileText className="h-4 w-4" />}
          />
          <KpiCard
            title="Enviados admin"
            value={kpis.enviadosPorAdmin}
            icon={<Send className="h-4 w-4" />}
          />
          <KpiCard
            title="Subidos supervisor"
            value={kpis.enviadosPorSupervisor}
            icon={<UserCircle className="h-4 w-4" />}
          />
          <KpiCard
            title="Destinatarios"
            value={kpis.destinatarios}
            icon={<UsersRound className="h-4 w-4" />}
          />
        </div>

        {/* ACCION SUBIR */}
        {canUpload && <div className="flex w-full flex-wrap items-center justify-between gap-3 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.28em] text-[#0061bd]">
              Distribución por equipo
            </p>
            <h2 className="mt-1 text-xl font-black uppercase text-slate-900 dark:text-white">
              Enviar archivo a empleados
            </h2>
            <p className="mt-1 text-sm font-medium text-slate-500 dark:text-slate-400">
              Elige supervisor y equipo; todos los integrantes recibirán el
              archivo.
            </p>
          </div>
          <DocumentosUploadModal
            equipos={equiposDestino}
            onSuccess={addDocumento}
          />
        </div>}

        {/* FILTROS */}
        <DocumentosFilters
          equipos={equiposDestino}
          supervisores={supervisores}
          filtroMes={filtroMes}
          setFiltroMes={setFiltroMes}
          filtroSupervisor={filtroSupervisor}
          setFiltroSupervisor={setFiltroSupervisor}
          filtroOrigen={filtroOrigen}
          setFiltroOrigen={setFiltroOrigen}
          canDownload={role === "admin" || role === "supervisor"}
          totalDocumentos={allDocumentos.length}
        />

        {/* LISTA */}
        <div className="w-full mt-4">
          <DocumentosList documentos={documentos} onDelete={removeDocumento} canDelete={role === "admin" || role === "supervisor"} />
        </div>
      </div>
    </div>
  );
}

function KpiCard({
  title,
  value,
  icon,
}: {
  title: string;
  value: number;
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
    </Card>
  );
}
