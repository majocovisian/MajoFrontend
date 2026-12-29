import { EtiquetaVendedorVodafone } from "@/components/shared/EtiquetaVendedorVodafone";
import * as React from "react";
import { ChevronDown, DownloadCloud, Loader2 } from "lucide-react";
import { DarkCard } from "@/components/ui/dark-card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MESES_DOCUMENTOS } from "../constants/documento.constants";
import { documentosService } from "../services/documentosService";
import type { Equipo } from "@/types/equipo.types";

interface Props {
  equipos: Equipo[];
  supervisores?: { id: string; nombre: string }[];
  filtroMes: string;
  setFiltroMes: (val: string) => void;
  filtroSupervisor: string;
  setFiltroSupervisor: (val: string) => void;
  filtroOrigen: string;
  setFiltroOrigen: (val: string) => void;
  canDownload?: boolean;
  totalDocumentos: number;
}

export function DocumentosFilters({
  equipos,
  supervisores = [],
  filtroMes,
  setFiltroMes,
  filtroSupervisor,
  setFiltroSupervisor,
  filtroOrigen,
  setFiltroOrigen,
  canDownload = false,
  totalDocumentos,
}: Props) {
  const [downloadMenuOpen, setDownloadMenuOpen] = React.useState(false);
  const [downloading, setDownloading] = React.useState(false);

  const listaSupervisores =
    supervisores.length > 0
      ? supervisores
      : equipos.map((equipo) => ({
          id: equipo.supervisor.id,
          nombre: `${equipo.supervisor.nombre} · ${equipo.nombre}`,
        }));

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

  return (
    <DarkCard
      title="Filtros de Búsqueda"
      subtitle="Filtra los documentos distribuidos por equipo"
    >
      <div className="flex flex-wrap items-end gap-4">
        <div className="grid flex-1 grid-cols-1 gap-4 md:grid-cols-3">
          <FilterSelect
            label="Supervisor"
            value={filtroSupervisor}
            onChange={setFiltroSupervisor}
          >
            <option value="todos">Todos los supervisores</option>
            {listaSupervisores.map((supervisor) => (
              <option key={supervisor.id} value={supervisor.id}>
                {supervisor.nombre}
              </option>
            ))}
          </FilterSelect>

          <FilterSelect
            label="Periodo / Mes"
            value={filtroMes}
            onChange={setFiltroMes}
          >
            <option value="todos">Cualquier mes</option>
            {MESES_DOCUMENTOS.map((m) => (
              <option key={m.id} value={m.id}>
                {m.label}
              </option>
            ))}
          </FilterSelect>

          <FilterSelect
            label="Origen"
            value={filtroOrigen}
            onChange={setFiltroOrigen}
          >
            <option value="todos">Todos</option>
            <option value="admin">Subidos por admin</option>
            <option value="supervisor">Subidos por supervisor</option>
          </FilterSelect>
        </div>

        {canDownload && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                disabled={downloading || totalDocumentos === 0}
                className="group inline-flex h-10 items-center gap-3 rounded-full bg-[#004a99] px-5 text-xs font-black uppercase text-white shadow-sm transition hover:bg-[#0061bd] disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
              >
                {downloading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <DownloadCloud className="mr-1 h-4 w-4" />
                )}
                Descargar
                <ChevronDown className="ml-1 h-3.5 w-3.5 transition-transform group-data-[state=open]:rotate-180" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="w-72 rounded-2xl border border-slate-200 bg-white p-0 shadow-xl dark:border-slate-700 dark:bg-slate-800"
            >
              <DropdownMenuItem
                onSelect={() => void descargarDocumentos()}
                className="flex items-center gap-3 rounded-none px-4 py-3.5 focus:bg-slate-50 dark:focus:bg-slate-700 cursor-pointer"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#004a99]/10 text-[#004a99] dark:bg-[#5C9DFF]/20 dark:text-[#5C9DFF]">
                  <DownloadCloud className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-xs font-black text-slate-800 uppercase dark:text-white">
                    Descarga masiva
                  </p>
                  <p className="text-[10px] font-medium text-slate-400">
                    Todos los documentos en un ZIP
                  </p>
                </div>
              </DropdownMenuItem>
              <DropdownMenuSeparator className="mx-0 my-0 bg-slate-100 dark:bg-slate-700" />
              <div className="px-4 py-3">
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">
                  Seleccionar supervisor
                </p>
                <div className="max-h-48 overflow-y-auto space-y-1">
                  {listaSupervisores.length > 0 ? (
                    listaSupervisores.map((empleado) => (
                      <button
                        key={empleado.id}
                        type="button"
                        onClick={() => void descargarDocumentos(empleado.id)}
                        className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs font-bold text-slate-700 transition hover:bg-emerald-50 hover:text-emerald-700 dark:text-slate-200 dark:hover:bg-emerald-500/10 cursor-pointer"
                      >
                        <span className="truncate">{empleado.nombre}</span> <EtiquetaVendedorVodafone id={empleado.id} className="ml-2 mr-auto" />
                        <span className="ml-3 shrink-0 text-[10px] font-black uppercase text-slate-400">
                          Descargar
                        </span>
                      </button>
                    ))
                  ) : (
                    <p className="py-2 text-xs font-medium text-slate-400">
                      No hay empleados con documentos.
                    </p>
                  )}
                </div>
              </div>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>
    </DarkCard>
  );
}

function FilterSelect({
  label,
  value,
  onChange,
  children,
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label className="text-[10px] font-black uppercase text-slate-500 dark:text-slate-300">
        {label}
      </label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="flex h-10 w-full items-center justify-between rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-900 shadow-sm focus:outline-none focus:ring-2 focus:ring-[#0061bd] dark:border-slate-700 dark:bg-slate-900 dark:text-white cursor-pointer"
      >
        {children}
      </select>
    </div>
  );
}
