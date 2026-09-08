"use client";

import * as React from "react";
import { ChevronDown, DownloadCloud, FileText, FolderOpen, Loader2, Send, UserCircle, UsersRound } from "lucide-react";
import { useDocumentos } from "../hooks/useDocumentos";
import { DocumentosFilters } from "./DocumentosFilters";
import { DocumentosList } from "./DocumentosList";
import { DocumentosUploadModal } from "./DocumentosUploadModal";
import { Skeleton } from "@/components/ui/skeleton";
import { Card } from "@/components/ui/card";
import { useClock } from "@/hooks/use-clock";
import { useClientRole } from "@/features/layout/hooks/useClientRole";
import { documentosService } from "../services/documentosService";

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
  const [downloadMenuOpen, setDownloadMenuOpen] = React.useState(false);
  const [downloading, setDownloading] = React.useState(false);
  const canUpload = role === "supervisor";
  const supervisores = Array.from(
    new Map(allDocumentos.map((doc) => [doc.supervisorId, { id: doc.supervisorId, nombre: doc.supervisor }])).values(),
  ).filter((supervisor) => supervisor.id);

  const descargarDocumentos = async (empleadoId?: string) => {
    setDownloading(true);
    try {
      await documentosService.descargarZip(empleadoId);
      setDownloadMenuOpen(false);
    } catch (error) {
      console.error("Error descargando documentos:", error);
    } finally {
      setDownloading(false);
    }
  };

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
              <h1 className="mt-1 truncate text-2xl font-black uppercase leading-none text-[#004a99] dark:text-white md:text-3xl">
                Documentos y archivos
              </h1>
              <p className="mt-1 text-sm font-medium text-slate-500 dark:text-slate-400">
                Distribuye archivos por equipo y supervisa lo que los
                supervisores envían a sus empleados.
              </p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-2xl font-black leading-none text-[#004a99] tabular-nums dark:text-white md:text-3xl">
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
        {canUpload && <div className="flex w-full flex-wrap items-center justify-between gap-3 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.28em] text-[#0061bd]">
              Distribución por equipo
            </p>
            <h2 className="mt-1 text-xl font-black uppercase text-slate-900 dark:text-slate-100">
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
        />

        {(role === "admin" || role === "supervisor") && (
          <div className="relative flex flex-wrap items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => setDownloadMenuOpen((open) => !open)}
              disabled={downloading || allDocumentos.length === 0}
              className="inline-flex h-12 items-center gap-3 rounded-full bg-[#0058a8] px-6 text-sm font-black uppercase tracking-wide text-white shadow-md transition hover:bg-[#004a99] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {downloading ? <Loader2 className="h-5 w-5 animate-spin" /> : <DownloadCloud className="h-5 w-5" />}
              Descargar
              <ChevronDown className={`h-4 w-4 transition-transform ${downloadMenuOpen ? "rotate-180" : ""}`} />
            </button>

            {downloadMenuOpen && !downloading && (
              <div className="absolute right-0 top-14 z-20 w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl dark:border-slate-700 dark:bg-slate-900">
                <button
                  type="button"
                  onClick={() => void descargarDocumentos()}
                  className="flex w-full items-center gap-4 border-b border-slate-100 p-4 text-left transition hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800"
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-[#0058a8] dark:bg-blue-500/20 dark:text-blue-300">
                    <DownloadCloud className="h-5 w-5" />
                  </span>
                  <span>
                    <span className="block text-sm font-black uppercase text-slate-800 dark:text-white">Descarga masiva</span>
                    <span className="mt-1 block text-xs font-medium text-slate-400">Todos los documentos en un ZIP</span>
                  </span>
                </button>

                <div className="border-b border-slate-100 px-4 py-3 dark:border-slate-800">
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Seleccionar empleado</p>
                  <div className="mt-2 max-h-48 overflow-y-auto">
                    {supervisores.length > 0 ? supervisores.map((empleado) => (
                      <button
                        key={empleado.id}
                        type="button"
                        onClick={() => void descargarDocumentos(empleado.id)}
                        className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm font-bold text-slate-700 transition hover:bg-emerald-50 hover:text-emerald-700 dark:text-slate-200 dark:hover:bg-emerald-500/10"
                      >
                        <span className="truncate">{empleado.nombre}</span>
                        <span className="ml-3 shrink-0 text-[10px] font-black uppercase text-slate-400">Descargar</span>
                      </button>
                    )) : (
                      <p className="py-2 text-xs font-medium text-slate-400">No hay empleados con documentos.</p>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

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
    <Card className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
      <div className="flex items-center justify-between gap-3">
        <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
          {title}
        </p>
        <div className="text-[#004a99] dark:text-blue-300">{icon}</div>
      </div>
      <p className="mt-3 text-3xl font-black leading-none text-slate-950 dark:text-white">
        {value}
      </p>
    </Card>
  );
}
