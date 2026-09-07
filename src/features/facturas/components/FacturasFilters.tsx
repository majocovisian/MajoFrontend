import { DownloadCloud, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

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
    <div className="rounded-3xl border border-slate-200 bg-white p-5 text-left shadow-sm dark:border-slate-700 dark:bg-slate-900">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="grid flex-1 gap-4 md:grid-cols-[1.5fr_1fr_1fr_1fr]">
          <div className="space-y-2">
            <p className="ml-1 text-[10px] font-black uppercase tracking-widest text-slate-400">Buscar trabajador</p>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder="Nombre, código, RUC, área..."
                className="h-11 rounded-2xl border-slate-200 bg-white pl-9 text-sm font-bold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              />
            </div>
          </div>
          <FilterSelect label="Periodo" value={filtroMes} onChange={setFiltroMes} values={listaMeses} allLabel="Todos los meses" />
          <FilterSelect label="Rol" value={filtroRol} onChange={setFiltroRol} values={listaRoles} allLabel="Todos los roles" />
          <FilterSelect label="Estado" value={filtroEstado} onChange={setFiltroEstado} values={listaEstados} allLabel="Todos los estados" />
        </div>
        <Button
          onClick={onDownloadAll}
          className="h-11 rounded-full bg-[#004a99] px-5 text-xs font-black uppercase text-white shadow-sm hover:bg-[#0061bd]"
        >
          <DownloadCloud className="mr-2 h-4 w-4" />
          Descargar subidas
        </Button>
      </div>
    </div>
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
      <p className="ml-1 text-[10px] font-black uppercase tracking-widest text-slate-400">{label}</p>
      <Select onValueChange={onChange} value={value}>
        <SelectTrigger className="h-11 w-full rounded-2xl border-slate-200 bg-white text-xs font-black uppercase text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
          <SelectValue placeholder="Seleccionar" />
        </SelectTrigger>
        <SelectContent>
          {values.map((item) => (
            <SelectItem key={item} value={item} className="text-xs font-bold uppercase">
              {item === "todos" ? allLabel : item.replace("_", " ")}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
