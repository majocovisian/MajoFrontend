import { EtiquetaVendedorVodafone } from "@/components/shared/EtiquetaVendedorVodafone";
import * as React from "react";
import {
  Search,
  X,
  Users,
  GraduationCap,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { DarkCard } from "@/components/ui/dark-card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import type { EmpleadoOption, FiltroEstado, ModoReporte, TipoUsuario } from "@/types/asistencia.types";

interface Props {
  searchTerm: string;
  onSearchChange: (term: string) => void;
  onClear: () => void;
  selectedFechaISO: string;
  setSelectedFechaISO: (iso: string) => void;
  isToday: boolean;
  canGoBack: boolean;
  canGoForward: boolean;
  goToPrevDay: () => void;
  goToNextDay: () => void;
  minFechaISO: string;
  modo: ModoReporte;
  onModoChange: (m: ModoReporte) => void;
  empleados: EmpleadoOption[];

  tipoUsuario: TipoUsuario;
  onTipoChange: (t: TipoUsuario) => void;
  estadoFiltro: FiltroEstado;
  onEstadoFiltroChange: (e: FiltroEstado) => void;
}

export function AsistenciaFilters({
  searchTerm,
  onSearchChange,
  onClear,
  selectedFechaISO,
  setSelectedFechaISO,
  isToday,
  canGoBack,
  canGoForward,
  goToPrevDay,
  goToNextDay,
  minFechaISO,
  modo,
  onModoChange,
  empleados,
  tipoUsuario,
  onTipoChange,
  estadoFiltro,
  onEstadoFiltroChange,
}: Props) {
  const [open, setOpen] = React.useState(false);

  const sugerencias = React.useMemo(() => {
    const t = searchTerm.toLowerCase().trim();
    if (!t) return [];
    return empleados
      .filter((e) => e.nombre.toLowerCase().includes(t))
      .slice(0, 8);
  }, [searchTerm, empleados]);

  const todayLimaISO = React.useMemo(() => {
    return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Lima" }).format(new Date());
  }, []);

  return (
    <DarkCard className="overflow-visible">
      <div className="flex flex-wrap items-end gap-6">
        <div className="w-[240px] space-y-1.5 text-left">
          <div className="flex items-center justify-between ml-1">
            <label className="text-[10px] font-black uppercase text-slate-500 dark:text-slate-300">
              Fecha de reporte
            </label>
            {isToday ? (
              <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400 uppercase">
                Hoy
              </span>
            ) : (
              <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400 uppercase">
                Histórico
              </span>
            )}
          </div>
          <div className="flex h-10 items-center gap-1">
            <button
              type="button"
              onClick={goToPrevDay}
              disabled={!canGoBack}
              title="Día anterior"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 transition-colors cursor-pointer"
            >
              <ChevronLeft size={16} />
            </button>
            <div className="relative flex-1">
              <Input
                type="date"
                value={selectedFechaISO}
                min={minFechaISO}
                max={todayLimaISO}
                onChange={(e) => e.target.value && setSelectedFechaISO(e.target.value)}
                className="h-10 w-full rounded-xl border-slate-200 bg-white px-3 text-xs font-bold text-slate-900 shadow-sm focus:outline-none focus:ring-2 focus:ring-[#0061bd] dark:border-slate-700 dark:bg-slate-900 dark:text-white cursor-pointer"
              />
            </div>
            <button
              type="button"
              onClick={goToNextDay}
              disabled={!canGoForward}
              title="Día siguiente"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 transition-colors cursor-pointer"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>

        <div className="flex-1 min-w-[220px] space-y-1.5 text-left relative">
          <label className="text-[10px] font-black uppercase text-slate-500 dark:text-slate-300 ml-1">
            Búsqueda rápida
          </label>
          <div className="relative">
            <Search
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              size={18}
            />
            <Input
              value={searchTerm}
              onChange={(e) => {
                onSearchChange(e.target.value);
                setOpen(true);
              }}
              onFocus={() => setOpen(true)}
              onBlur={() => setTimeout(() => setOpen(false), 150)}
              className="h-10 rounded-xl border-slate-200 bg-white pl-12 pr-9 text-xs font-bold text-slate-900 placeholder:text-slate-400 shadow-sm focus:outline-none focus:ring-2 focus:ring-[#0061bd] dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              placeholder={`Buscar ${tipoUsuario === "practicante" ? "practicante" : "empleado"}...`}
            />
            {searchTerm && (
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={onClear}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                title="Limpiar búsqueda"
              >
                <X size={14} />
              </button>
            )}
            {open && sugerencias.length > 0 && (
              <div className="absolute z-20 mt-1 max-h-56 w-full overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-xl dark:border-slate-700 dark:bg-slate-900">
                {sugerencias.map((e) => (
                  <button
                    key={e.id}
                    type="button"
                    onMouseDown={() => {
                      onSearchChange(e.nombre);
                      setOpen(false);
                    }}
                    className="w-full cursor-pointer px-4 py-2 text-left text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    {e.nombre} <EtiquetaVendedorVodafone id={e.id} className="ml-2" />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {tipoUsuario === "empleado" && (
          <div className="w-[160px] space-y-1.5 text-left">
            <label className="text-[10px] font-black uppercase text-slate-500 dark:text-slate-300 ml-1">
              Estado
            </label>
            <select
              value={estadoFiltro}
              onChange={(e) =>
                onEstadoFiltroChange(e.target.value as FiltroEstado)
              }
              className="h-10 w-full cursor-pointer rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-slate-900 shadow-sm focus:outline-none focus:ring-2 focus:ring-[#0061bd] dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            >
              <option value="todos">Todos</option>
              <option value="puntual">Puntual</option>
              <option value="tardanza">Tardanza</option>
              <option value="ausente">Falta</option>
            </select>
          </div>
        )}

        <div className="space-y-1.5">
          <label className="text-[10px] font-black uppercase text-slate-500 dark:text-slate-300 ml-1">
            Ver como
          </label>
          <div className="flex h-10 items-center gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => onTipoChange("empleado")}
              className={`flex items-center gap-1.5 px-3 h-8 rounded-lg text-[10px] font-black uppercase tracking-wide transition-all cursor-pointer ${
                tipoUsuario === "empleado"
                  ? "bg-white text-[#004a99] shadow-sm dark:bg-slate-700 dark:text-[#5C9DFF]"
                  : "text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              }`}
            >
              <Users size={12} /> Empleados
            </button>
            <button
              type="button"
              onClick={() => onTipoChange("practicante")}
              className={`flex items-center gap-1.5 px-3 h-8 rounded-lg text-[10px] font-black uppercase tracking-wide transition-all cursor-pointer ${
                tipoUsuario === "practicante"
                  ? "bg-white text-[#004a99] shadow-sm dark:bg-slate-700 dark:text-[#5C9DFF]"
                  : "text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              }`}
            >
              <GraduationCap size={12} /> Practicantes
            </button>
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-[10px] font-black uppercase text-slate-500 dark:text-slate-300 ml-1">
            Vista
          </label>
          <div className="flex h-10 items-center gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => onModoChange("recientes")}
              className={`px-3 h-8 rounded-lg text-[10px] font-black uppercase tracking-wide transition-all cursor-pointer ${
                modo === "recientes"
                  ? "bg-white text-[#004a99] shadow-sm dark:bg-slate-700 dark:text-[#5C9DFF]"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              Recientes
            </button>
            <button
              type="button"
              onClick={() => onModoChange("todos")}
              className={`px-3 h-8 rounded-lg text-[10px] font-black uppercase tracking-wide transition-all cursor-pointer ${
                modo === "todos"
                  ? "bg-white text-[#004a99] shadow-sm dark:bg-slate-700 dark:text-[#5C9DFF]"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              Todos
            </button>
          </div>
        </div>

        <div className="flex gap-2">
          <Button
            onClick={() => {
              onClear();
              onEstadoFiltroChange("todos");
            }}
            className="h-10 rounded-full border-none bg-[#004a99] px-6 text-[10px] font-black uppercase text-white shadow-sm hover:bg-[#0061bd] hover:text-white"
          >
            Limpiar
          </Button>
        </div>
      </div>
    </DarkCard>
  );
}
