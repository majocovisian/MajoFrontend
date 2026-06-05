import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Filter, Search } from "lucide-react";

interface EquipoFiltersProps {
  supervisores: string[];
  selectedSupervisor: string;
  onSupervisorChange: (val: string) => void;
  statusFilter: string;
  onStatusFilterChange: (val: string) => void;
  searchTerm: string;
  onSearchChange: (val: string) => void;
}

export function EquipoFilters({
  supervisores,
  selectedSupervisor,
  onSupervisorChange,
  statusFilter,
  onStatusFilterChange,
  searchTerm,
  onSearchChange,
}: EquipoFiltersProps) {
  return (
    <div className="bg-gray-50 rounded-2xl shadow-sm border border-gray-200 p-6 flex flex-col md:flex-row items-end gap-6">
      <div className={`space-y-2 transition-all duration-500 ${selectedSupervisor ? 'w-full md:w-1/3' : 'w-full md:w-2/3 mx-auto'}`}>
        <Label className="font-bold text-slate-800 ml-1">Supervisor</Label>
        <Select value={selectedSupervisor} onValueChange={(val) => { onSupervisorChange(val); onSearchChange(""); }}>
          <SelectTrigger className="w-full bg-white border-slate-300 h-11 rounded-xl shadow-sm">
            <SelectValue placeholder="Selecciona Supervisor" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="todos_supervisores" className="uppercase font-bold text-[10px]">Ver Todos</SelectItem>
            {supervisores.map((sup, idx) => (
              <SelectItem key={idx} value={sup} className="uppercase font-bold text-[10px]">{sup}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {selectedSupervisor && (
        <>
          <div className="w-full md:w-1/3 space-y-2 animate-in slide-in-from-left-4 duration-300">
            <Label className="font-bold text-slate-800 ml-1">Filtrar Estado</Label>
            <Select value={statusFilter} onValueChange={onStatusFilterChange}>
              <SelectTrigger className="w-full bg-white border-slate-300 h-11 rounded-xl shadow-sm">
                <div className="flex items-center gap-2">
                  <Filter className="w-4 h-4 text-[#0061bd]" />
                  <SelectValue placeholder="Estado" />
                </div>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Todos los empleados</SelectItem>
                <SelectItem value="asignados">Asignados</SelectItem>
                <SelectItem value="no_asignados">No Asignados</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="w-full md:w-1/3 space-y-2 animate-in slide-in-from-left-8 duration-500">
            <Label className="font-bold text-slate-800 ml-1">Buscar empleado</Label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input
                type="text"
                placeholder="Nombre del empleado..."
                className="pl-10 bg-white border-slate-300 h-11 rounded-xl shadow-sm"
                value={searchTerm}
                onChange={e => onSearchChange(e.target.value)}
              />
            </div>
          </div>
        </>
      )}
    </div>
  );
}
