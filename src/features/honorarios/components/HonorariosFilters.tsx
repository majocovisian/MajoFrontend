import { useState, useRef, useEffect } from "react";
import {
  DownloadCloud,
  Search,
  CheckSquare,
  Package,
  ChevronDown,
  X,
  Download,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { ReciboHonorarios } from "../services/honorariosService";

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
  const [showMenu, setShowMenu] = useState(false);
  const [showSelectModal, setShowSelectModal] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowMenu(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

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
      <div className="rounded-3xl border border-slate-200 bg-white p-5 text-left shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="grid flex-1 gap-4 md:grid-cols-[1.5fr_1fr_1fr_1fr]">
            <div className="space-y-2">
              <p className="ml-1 text-[10px] font-black uppercase tracking-widest text-slate-400">
                Buscar empleado
              </p>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <Input
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  placeholder=" "
                  className="h-11 rounded-2xl border-slate-200 bg-white pl-9 text-sm font-bold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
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

          <div className="relative" ref={menuRef}>
            <Button
              onClick={() => setShowMenu(!showMenu)}
              className="h-11 rounded-full bg-[#004a99] px-5 text-xs font-black uppercase text-white shadow-sm hover:bg-[#0061bd]"
            >
              <DownloadCloud className="mr-2 h-4 w-4" />
              Descargar
              <ChevronDown
                className={`ml-2 h-3.5 w-3.5 transition-transform ${showMenu ? "rotate-180" : ""}`}
              />
            </Button>
            {showMenu && (
              <div className="absolute right-0 top-full z-50 mt-2 w-72 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl dark:border-slate-700 dark:bg-slate-800">
                <button
                  type="button"
                  onClick={() => {
                    onDownloadAll();
                    setShowMenu(false);
                  }}
                  className="flex w-full items-center gap-3 px-4 py-3.5 text-left transition-colors hover:bg-slate-50 cursor-pointer dark:hover:bg-slate-700"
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
                </button>
                <div className="border-t border-slate-100 dark:border-slate-700" />
                <button
                  type="button"
                  onClick={() => {
                    setShowMenu(false);
                    setSelectedIds(new Set());
                    setShowSelectModal(true);
                  }}
                  className="flex w-full items-center gap-3 px-4 py-3.5 text-left transition-colors hover:bg-slate-50 cursor-pointer dark:hover:bg-slate-700"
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
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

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
    <div className="space-y-2">
      <p className="ml-1 text-[10px] font-black uppercase tracking-widest text-slate-400">
        {label}
      </p>
      <Select onValueChange={onChange} value={value}>
        <SelectTrigger className="h-11 w-full rounded-2xl border-slate-200 bg-white text-xs font-black uppercase text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-white">
          <SelectValue placeholder="Seleccionar" />
        </SelectTrigger>
        <SelectContent className="dark:bg-slate-800 dark:border-slate-700">
          {values.map((item) => (
            <SelectItem
              key={item}
              value={item}
              className="text-xs font-bold uppercase dark:text-white dark:focus:bg-slate-700"
            >
              {item === "todos" ? allLabel : item.replace(/_/g, " ")}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
