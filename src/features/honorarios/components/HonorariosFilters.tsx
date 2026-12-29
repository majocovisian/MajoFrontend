import { EtiquetaVendedorVodafone } from "@/components/shared/EtiquetaVendedorVodafone";
import { useState, useMemo } from "react";
import {
  DownloadCloud,
  Check,
  ChevronsUpDown,
  CheckSquare,
  Package,
  ChevronDown,
  X,
  Download,
} from "lucide-react";
import { DarkCard } from "@/components/ui/dark-card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import type { ReciboHonorarios } from "@/types/honorario.types";

interface Props {
  searchTerm: string;
  setSearchTerm: (val: string) => void;
  filtroMes: string;
  setFiltroMes: (val: string) => void;
  filtroRol: string;
  setFiltroRol: (val: string) => void;
  filtroEstado: string;
  setFiltroEstado: (val: string) => void;
  listaMeses: string[];
  listaRoles: string[];
  listaEstados: string[];
  onDownloadAll: () => void;
  onDownloadSelected: (ids: number[]) => void;
  allRecibos: ReciboHonorarios[];
}

export function HonorariosFilters({
  searchTerm,
  setSearchTerm,
  filtroMes,
  setFiltroMes,
  filtroRol,
  setFiltroRol,
  filtroEstado,
  setFiltroEstado,
  listaMeses,
  listaRoles,
  listaEstados,
  onDownloadAll,
  onDownloadSelected,
  allRecibos,
}: Props) {
  const [showSelectModal, setShowSelectModal] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [openEmpleado, setOpenEmpleado] = useState(false);

  const empleadosDisponibles = useMemo(() => {
    const map = new Map<number, string>();
    allRecibos.forEach((r) => {
      if (!map.has(r.empleadoId)) map.set(r.empleadoId, r.empleado);
    });
    return Array.from(map, ([empleadoId, empleado]) => ({ empleadoId, empleado })).sort(
      (a, b) => a.empleado.localeCompare(b.empleado),
    );
  }, [allRecibos]);

  const handleSelectEmpleado = (nombre: string) => {
    setSearchTerm(nombre === searchTerm ? "" : nombre);
    setOpenEmpleado(false);
  };

  const uploadedRecibos = allRecibos.filter((r) => r.reciboId);

  const toggleOne = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleAll = () => {
    if (selectedIds.size === uploadedRecibos.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(uploadedRecibos.map((r) => r.id)));
    }
  };

  const handleConfirmDownload = () => {
    const ids = Array.from(selectedIds)
      .map((id) => {
        const recibo = allRecibos.find((r) => r.id === id);
        return recibo?.reciboId ? Number(recibo.reciboId) : null;
      })
      .filter(Boolean) as number[];

    if (ids.length === 0) {
      alert("Selecciona al menos un empleado.");
      return;
    }
    onDownloadSelected(ids);
    setShowSelectModal(false);
    setSelectedIds(new Set());
  };

  return (
    <>
      <DarkCard
        title="Filtros de Búsqueda"
        subtitle="Filtra los recibos de honorarios"
      >
        <div className="flex flex-wrap items-end gap-4">
          <div className="grid flex-1 grid-cols-1 gap-4 md:grid-cols-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-black uppercase text-slate-500 dark:text-slate-300">
                Buscar empleado
              </label>
              <Popover open={openEmpleado} onOpenChange={setOpenEmpleado}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    role="combobox"
                    aria-expanded={openEmpleado}
                    className="flex h-10 w-full items-center justify-between rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-900 shadow-sm hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:hover:bg-slate-800"
                  >
                    <span className="truncate">
                      {searchTerm || "Buscar empleado..."}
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
                        {empleadosDisponibles.map((emp) => (
                          <CommandItem
                            key={emp.empleadoId}
                            value={emp.empleado}
                            onSelect={() => handleSelectEmpleado(emp.empleado)}
                            className="text-xs font-semibold cursor-pointer py-2 px-3"
                          >
                            <Check
                              className={cn(
                                "mr-2 h-3.5 w-3.5 shrink-0 text-[#0061bd]",
                                searchTerm === emp.empleado
                                  ? "opacity-100"
                                  : "opacity-0",
                              )}
                            />
                            <span className="truncate">{emp.empleado}</span>
                            <EtiquetaVendedorVodafone id={emp.empleadoId} />
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
            </div>
            <FilterSelect
              label="Periodo"
              value={filtroMes}
              onChange={setFiltroMes}
              values={listaMeses}
              allLabel="Todos los meses"
            />
            <FilterSelect
              label="Rol"
              value={filtroRol}
              onChange={setFiltroRol}
              values={listaRoles}
              allLabel="Todos los roles"
            />
            <FilterSelect
              label="Estado"
              value={filtroEstado}
              onChange={setFiltroEstado}
              values={listaEstados}
              allLabel="Todos los estados"
            />
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button className="group h-10 rounded-full bg-[#004a99] px-5 text-xs font-black uppercase text-white shadow-sm hover:bg-[#0061bd]">
                <DownloadCloud className="mr-2 h-4 w-4" />
                Descargar
                <ChevronDown className="ml-2 h-3.5 w-3.5 transition-transform group-data-[state=open]:rotate-180" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="w-72 rounded-2xl border border-slate-200 bg-white p-0 shadow-xl dark:border-slate-700 dark:bg-slate-800"
            >
              <DropdownMenuItem
                onSelect={onDownloadAll}
                className="flex items-center gap-3 rounded-none px-4 py-3.5 focus:bg-slate-50 dark:focus:bg-slate-700"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#004a99]/10 text-[#004a99] dark:bg-[#5C9DFF]/20 dark:text-[#5C9DFF]">
                  <Package size={18} />
                </div>
                <div>
                  <p className="text-xs font-black text-slate-800 uppercase dark:text-white">
                    Descarga masiva
                  </p>
                  <p className="text-[10px] font-medium text-slate-400">
                    Todos los recibos subidos en un ZIP
                  </p>
                </div>
              </DropdownMenuItem>
              <DropdownMenuSeparator className="mx-0 my-0 bg-slate-100 dark:bg-slate-700" />
              <DropdownMenuItem
                onSelect={() => {
                  setSelectedIds(new Set());
                  setShowSelectModal(true);
                }}
                className="flex items-center gap-3 rounded-none px-4 py-3.5 focus:bg-slate-50 dark:focus:bg-slate-700"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400">
                  <CheckSquare size={18} />
                </div>
                <div>
                  <p className="text-xs font-black text-slate-800 uppercase dark:text-white">
                    Seleccionar empleados
                  </p>
                  <p className="text-[10px] font-medium text-slate-400">
                    Elige quién descargar ({uploadedRecibos.length}{" "}
                    disponibles)
                  </p>
                </div>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </DarkCard>

      {showSelectModal && (
        <div className="fixed inset-0 z-100 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="w-[min(500px,calc(100vw-2rem))] max-h-[80vh] rounded-2xl border border-slate-200 bg-white shadow-2xl flex flex-col dark:border-slate-700 dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-700">
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#0061bd] dark:text-[#5C9DFF]">
                  Seleccionar empleados
                </p>
                <h3 className="text-lg font-black text-slate-900 uppercase dark:text-white">
                  Descargar recibos
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowSelectModal(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer dark:hover:bg-slate-800"
              >
                <X size={18} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-1">
              {uploadedRecibos.length === 0 ? (
                <p className="py-8 text-center text-xs font-bold text-slate-400">
                  No hay recibos subidos para seleccionar
                </p>
              ) : (
                <>
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={toggleAll}
                    onKeyDown={(e) => e.key === "Enter" && toggleAll()}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-slate-50 cursor-pointer mb-2 border border-slate-100 dark:hover:bg-slate-800 dark:border-slate-700"
                  >
                    <Checkbox
                      checked={
                        selectedIds.size === uploadedRecibos.length &&
                        uploadedRecibos.length > 0
                      }
                      className="rounded"
                    />
                    <span className="text-xs font-black text-slate-700 uppercase dark:text-white">
                      {selectedIds.size === uploadedRecibos.length
                        ? "Deseleccionar todos"
                        : "Seleccionar todos"}
                    </span>
                    <span className="ml-auto text-[10px] font-bold text-slate-400">
                      {selectedIds.size}/{uploadedRecibos.length}
                    </span>
                  </div>
                  {uploadedRecibos.map((recibo) => (
                    <div
                      key={recibo.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => toggleOne(recibo.id)}
                      onKeyDown={(e) =>
                        e.key === "Enter" && toggleOne(recibo.id)
                      }
                      className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors cursor-pointer ${
                        selectedIds.has(recibo.id)
                          ? "bg-[#004a99]/5 border border-[#004a99]/20 dark:bg-[#5C9DFF]/10 dark:border-[#5C9DFF]/30"
                          : "hover:bg-slate-50 border border-transparent dark:hover:bg-slate-800"
                      }`}
                    >
                      <Checkbox
                        checked={selectedIds.has(recibo.id)}
                        className="rounded"
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-black text-slate-800 uppercase truncate dark:text-white">
                          {recibo.empleado}
                        </p>
                        <EtiquetaVendedorVodafone id={recibo.empleadoId} />
                        <p className="text-[10px] font-medium text-slate-400 truncate">
                          {recibo.fileName}
                        </p>
                      </div>
                    </div>
                  ))}
                </>
              )}
            </div>

            <div className="flex items-center justify-between border-t border-slate-200 px-6 py-4 dark:border-slate-700">
              <p className="text-[10px] font-bold text-slate-400">
                {selectedIds.size} seleccionado(s)
              </p>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => setShowSelectModal(false)}
                  className="h-9 rounded-full px-4 text-[10px] font-black uppercase cursor-pointer dark:border-slate-700 dark:text-white dark:hover:bg-slate-800"
                >
                  Cancelar
                </Button>
                <Button
                  onClick={handleConfirmDownload}
                  disabled={selectedIds.size === 0}
                  className="h-9 rounded-full bg-emerald-600 px-4 text-[10px] font-black uppercase text-white hover:bg-emerald-700 disabled:opacity-50 cursor-pointer"
                >
                  <Download className="mr-2 h-3.5 w-3.5" />
                  Descargar ZIP ({selectedIds.size})
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function FilterSelect({
  label,
  value,
  onChange,
  values,
  allLabel,
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
  values: string[];
  allLabel: string;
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
        {values.map((item) => (
          <option key={item} value={item}>
            {item === "todos" ? allLabel : item.replace(/_/g, " ")}
          </option>
        ))}
      </select>
    </div>
  );
}
