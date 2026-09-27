import { DownloadCloud, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DarkCard } from "@/components/ui/dark-card";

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
}

export function FacturasFilters({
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
}: Props) {
  return (
    <DarkCard
      title="Filtros de Búsqueda"
      subtitle="Filtra las facturas por trabajador, periodo, rol o estado"
    >
      <div className="flex flex-wrap items-end gap-4">
        <div className="grid flex-1 grid-cols-1 gap-4 md:grid-cols-[1.5fr_1fr_1fr_1fr]">
          <div className="space-y-1.5">
            <label className="text-[10px] font-black uppercase text-slate-500 dark:text-slate-300">
              Buscar trabajador
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder="Nombre, código, RUC, área..."
                className="h-10 rounded-xl border-slate-200 bg-white pl-9 text-xs font-bold text-slate-900 shadow-sm focus:border-[#0061bd] focus:ring-[#0061bd]/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>
          </div>
          <FilterSelect label="Periodo" value={filtroMes} onChange={setFiltroMes} values={listaMeses} allLabel="Todos los meses" />
          <FilterSelect label="Rol" value={filtroRol} onChange={setFiltroRol} values={listaRoles} allLabel="Todos los roles" />
          <FilterSelect label="Estado" value={filtroEstado} onChange={setFiltroEstado} values={listaEstados} allLabel="Todos los estados" />
        </div>
        <Button
          onClick={onDownloadAll}
          className="h-10 rounded-full bg-[#004a99] px-5 text-xs font-black uppercase text-white shadow-sm hover:bg-[#0061bd]"
        >
          <DownloadCloud className="mr-2 h-4 w-4" />
          Descargar subidas
        </Button>
      </div>
    </DarkCard>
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
