// src/features/asistencia/components/AsistenciaFilters.tsx
import * as React from "react";
import {
  Search,
  Calendar as CalendarIcon,
  X,
  Users,
  GraduationCap,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import type {
  EmpleadoOption,
  ModoReporte,
  TipoUsuario,
} from "../hooks/useAsistenciaReporte";

interface Props {
  searchTerm: string;
  onSearchChange: (term: string) => void;
  onClear: () => void;
  onSearch: () => void;
  selectedDate: string;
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
}

export function AsistenciaFilters({
  searchTerm,
  onSearchChange,
  onClear,
  onSearch,
  selectedDate,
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
    <Card className="overflow-visible rounded-md border border-slate-200 bg-white p-4 shadow-md dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-wrap items-end gap-6">
        {/* Fecha de reporte con navegación */}
        <div className="w-[240px] space-y-1.5 text-left">
          <div className="flex items-center justify-between ml-1">
            <label className="text-[10px] font-black text-slate-500 uppercase">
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
          <div className="flex h-9 items-center gap-1">
            <button
              type="button"
              onClick={goToPrevDay}
              disabled={!canGoBack}
              title="Día anterior"
              className="flex h-9 w-8 items-center justify-center rounded-md border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 transition-colors cursor-pointer"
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
                className="h-9 w-full rounded-md border-slate-200 bg-slate-50 px-2 text-xs font-bold text-slate-700 shadow-sm dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 cursor-pointer"
              />
            </div>
            <button
              type="button"
              onClick={goToNextDay}
              disabled={!canGoForward}
              title="Día siguiente"
              className="flex h-9 w-8 items-center justify-center rounded-md border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 transition-colors cursor-pointer"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>

        {/* Búsqueda rápida (combobox) */}
        <div className="flex-1 min-w-[220px] space-y-1.5 text-left relative">
          <label className="text-[10px] font-black text-slate-500 uppercase ml-1">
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
              className="h-9 rounded-md border-slate-200 bg-slate-50 pl-12 pr-9 text-xs font-medium placeholder:text-slate-400 shadow-sm dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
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
              <div className="absolute z-20 mt-1 max-h-56 w-full overflow-y-auto rounded-md border border-slate-200 bg-white shadow-lg dark:border-slate-700 dark:bg-slate-900">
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
                    {e.nombre}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ✅ NUEVO TOGGLE: Tipo de Usuario */}
        <div className="space-y-1.5">
          <label className="text-[10px] font-black text-slate-500 uppercase ml-1">
            Ver como
          </label>
          <div className="flex h-9 items-center gap-1 rounded-md bg-slate-100 p-1 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => onTipoChange("empleado")}
              className={`flex items-center gap-1.5 px-3 h-7 rounded text-[10px] font-black uppercase tracking-wide transition-all cursor-pointer ${
                tipoUsuario === "empleado"
                  ? "bg-white text-[#004a99] shadow-sm dark:bg-slate-700 dark:text-blue-300"
                  : "text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              }`}
            >
              <Users size={12} /> Empleados
            </button>
            <button
              type="button"
              onClick={() => onTipoChange("practicante")}
              className={`flex items-center gap-1.5 px-3 h-7 rounded text-[10px] font-black uppercase tracking-wide transition-all cursor-pointer ${
                tipoUsuario === "practicante"
                  ? "bg-white text-[#004a99] shadow-sm dark:bg-slate-700 dark:text-blue-300"
                  : "text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              }`}
            >
              <GraduationCap size={12} /> Practicantes
            </button>
          </div>
        </div>

        {/* Vista: Recientes / Todos */}
        <div className="space-y-1.5">
          <label className="text-[10px] font-black text-slate-500 uppercase ml-1">
            Vista
          </label>
          <div className="flex h-9 items-center gap-1 rounded-md bg-slate-100 p-1 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => onModoChange("recientes")}
              className={`px-3 h-7 rounded text-[10px] font-black uppercase tracking-wide transition-all cursor-pointer ${
                modo === "recientes"
                  ? "bg-white text-[#004a99] shadow-sm dark:bg-slate-700 dark:text-blue-300"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              Recientes
            </button>
            <button
              type="button"
              onClick={() => onModoChange("todos")}
              className={`px-3 h-7 rounded text-[10px] font-black uppercase tracking-wide transition-all cursor-pointer ${
                modo === "todos"
                  ? "bg-white text-[#004a99] shadow-sm dark:bg-slate-700 dark:text-blue-300"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              Todos
            </button>
          </div>
        </div>

        {/* Acciones */}
        <div className="flex gap-2">
          <Button
            onClick={onSearch}
            className="bg-[#004a99] hover:bg-[#0061bd] text-white font-black text-[10px] px-6 h-9 rounded-md shadow-sm uppercase"
          >
            BUSCAR
          </Button>
          <Button
            variant="outline"
            onClick={onClear}
            className="h-9 rounded-md border-slate-200 px-6 text-[10px] font-black uppercase text-slate-500 shadow-sm hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
          >
            LIMPIAR
          </Button>
        </div>
      </div>
    </Card>
  );
}
