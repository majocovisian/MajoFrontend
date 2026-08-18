import * as React from "react";
import { Check, ChevronsUpDown, Loader2 } from "lucide-react";
import { DarkCard } from "@/components/ui/dark-card";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import type { UserRole } from "@/types/auth.types";

interface EstadisticaFiltros {
  empleadoId: string;
  mes: string;
  anio: string;
}

interface EmpleadoOption {
  id_empleado: string;
  nombres: string;
  apellidos: string;
  usuario?: { estado: string };
}

type EstadoFiltro = "activo" | "inactivo" | "todos";

interface Props {
  filtros: EstadisticaFiltros;
  updateFiltro: (field: keyof EstadisticaFiltros, value: string) => void;
  onApply: () => void;
  onClear: () => void;
  loading?: boolean;
  empleados: EmpleadoOption[];
  filtroEstado: EstadoFiltro;
  onEstadoChange: (v: EstadoFiltro) => void;
  role: UserRole;
}

// ✅ AÑOS DINÁMICOS: desde 2025 hasta el año actual del sistema.
//    2026 → [2025, 2026] · 2027 → [2025, 2026, 2027] (automático, sin tocar código)
const ANIO_INICIO = 2025;
const ANIOS = Array.from(
  { length: Math.max(new Date().getFullYear(), ANIO_INICIO) - ANIO_INICIO + 1 },
  (_, i) => (ANIO_INICIO + i).toString(),
);

const MESES = [
  { value: "1", label: "Enero" },
  { value: "2", label: "Febrero" },
  { value: "3", label: "Marzo" },
  { value: "4", label: "Abril" },
  { value: "5", label: "Mayo" },
  { value: "6", label: "Junio" },
  { value: "7", label: "Julio" },
  { value: "8", label: "Agosto" },
  { value: "9", label: "Septiembre" },
  { value: "10", label: "Octubre" },
  { value: "11", label: "Noviembre" },
  { value: "12", label: "Diciembre" },
];

const ESTADOS: { value: EstadoFiltro; label: string }[] = [
  { value: "activo", label: "Activos" },
  { value: "inactivo", label: "Inactivos" },
  { value: "todos", label: "Todos" },
];

export function EstadisticasFilters({
  filtros,
  updateFiltro,
  onApply,
  onClear,
  loading,
  empleados,
  filtroEstado,
  onEstadoChange,
  role,
}: Props) {
  const [open, setOpen] = React.useState(false);
  const empleadoSeleccionado = empleados.find(
    (emp) => emp.id_empleado === filtros.empleadoId,
  );
  const labelEmpleado = empleadoSeleccionado
    ? `${empleadoSeleccionado.nombres} ${empleadoSeleccionado.apellidos}`
    : "Seleccione empleado...";

  const handleSelectEmpleado = (value: string) => {
    updateFiltro("empleadoId", value === filtros.empleadoId ? "" : value);
    setOpen(false);
  };

  // El select de estado solo lo ve el Admin; supervisor/empleado siempre activos
  const muestraFiltroEstado = role === "admin";

  return (
    <DarkCard title="Filtros de Búsqueda" subtitle="Personaliza tu análisis">
      <div className="flex flex-col gap-5">
        <div
          className={cn(
            "grid grid-cols-1 gap-4",
            muestraFiltroEstado ? "md:grid-cols-4" : "md:grid-cols-3",
          )}
        >
          {/* 1️⃣ EMPLEADO */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-black uppercase text-slate-500 dark:text-slate-300">
              Empleado
            </label>
            <Popover open={open} onOpenChange={setOpen}>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  role="combobox"
                  aria-expanded={open}
                  className="w-full h-10 justify-between rounded-xl text-xs font-bold border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm hover:bg-slate-50 dark:hover:bg-slate-800 px-3"
                >
                  <span className="truncate">
                    {empleadoSeleccionado
                      ? labelEmpleado
                      : "Seleccione empleado..."}
                  </span>
                  <ChevronsUpDown className="ml-2 h-3.5 w-3.5 shrink-0 opacity-50" />
                </Button>
              </PopoverTrigger>
              <PopoverContent
                className="w-[--radix-popover-trigger-width] p-0 rounded-xl shadow-xl border-slate-200 dark:border-slate-700"
                align="start"
              >
                <Command>
                  <CommandInput
                    placeholder="Buscar empleado..."
                    className="h-10 text-xs font-bold"
                  />
                  <CommandList className="max-h-62.5">
                    <CommandEmpty className="py-4 text-center text-xs text-slate-400">
                      No se encontró ningún empleado.
                    </CommandEmpty>
                    <CommandGroup>
                      {empleados.map((emp) => {
                        const nombreCompleto = `${emp.nombres} ${emp.apellidos}`;
                        const inactivo = emp.usuario?.estado === "inactivo";
                        return (
                          <CommandItem
                            key={emp.id_empleado}
                            value={nombreCompleto}
                            onSelect={() =>
                              handleSelectEmpleado(emp.id_empleado)
                            }
                            className="text-xs font-semibold cursor-pointer py-2 px-3"
                          >
                            <Check
                              className={cn(
                                "mr-2 h-3.5 w-3.5 text-[#0061bd]",
                                filtros.empleadoId === emp.id_empleado
                                  ? "opacity-100"
                                  : "opacity-0",
                              )}
                            />
                            <span className="truncate">{nombreCompleto}</span>
                            {inactivo && (
                              <span className="ml-auto text-[9px] font-black uppercase text-red-500 bg-red-50 dark:bg-red-900/20 px-1.5 py-0.5 rounded">
                                Inactivo
                              </span>
                            )}
                          </CommandItem>
                        );
                      })}
                    </CommandGroup>
                  </CommandList>
                </Command>
              </PopoverContent>
            </Popover>
          </div>

          {/* 2️⃣ ESTADO (SOLO ADMIN) */}
          {muestraFiltroEstado && (
            <div className="space-y-1.5">
              <label className="text-[10px] font-black uppercase text-slate-500 dark:text-slate-300">
                Estado
              </label>
              <select
                value={filtroEstado}
                onChange={(e) => onEstadoChange(e.target.value as EstadoFiltro)}
                className="flex h-10 w-full items-center justify-between rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-900 shadow-sm focus:outline-none focus:ring-2 focus:ring-[#0061bd] dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              >
                {ESTADOS.map((est) => (
                  <option key={est.value} value={est.value}>
                    {est.label}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* 3️⃣ MES (antes iba después del año) */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-black uppercase text-slate-500 dark:text-slate-300">
              Mes
            </label>
            <select
              value={filtros.mes}
              onChange={(e) => updateFiltro("mes", e.target.value)}
              className="flex h-10 w-full items-center justify-between rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-900 shadow-sm focus:outline-none focus:ring-2 focus:ring-[#0061bd] dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            >
              {MESES.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>

          {/* 4️⃣ AÑO (solo 2025 → actual, automático) */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-black uppercase text-slate-500 dark:text-slate-300">
              Año
            </label>
            <select
              value={filtros.anio}
              onChange={(e) => updateFiltro("anio", e.target.value)}
              className="flex h-10 w-full items-center justify-between rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-900 shadow-sm focus:outline-none focus:ring-2 focus:ring-[#0061bd] dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            >
              {ANIOS.map((anio) => (
                <option key={anio} value={anio}>
                  {anio}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex gap-2 pt-4 border-t border-slate-200 dark:border-slate-700">
          <Button
            onClick={onApply}
            disabled={loading}
            className="bg-[#004a99] hover:bg-[#0061bd] text-white font-black text-[10px] px-6 h-8 rounded-md shadow-sm uppercase flex items-center gap-2 disabled:opacity-70"
          >
            {loading && <Loader2 size={12} className="animate-spin" />}
            Aplicar Filtro
          </Button>
          <Button
            onClick={onClear}
            variant="outline"
            disabled={loading}
            className="text-slate-500 dark:text-slate-200 font-black text-[10px] px-6 h-8 rounded-md border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 shadow-sm uppercase"
          >
            Limpiar
          </Button>
        </div>
      </div>
    </DarkCard>
  );
}
