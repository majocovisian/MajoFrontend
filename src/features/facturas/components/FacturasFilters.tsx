import * as React from "react";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from "@/components/ui/select";

interface Props {
  filtroEmpleado: string;
  setFiltroEmpleado: (val: string) => void;
  listaNombres: string[];
}

export function FacturasFilters({ filtroEmpleado, setFiltroEmpleado, listaNombres }: Props) {
  return (
    <div className="flex justify-center text-left">
      <div className="bg-white rounded-2xl p-4 shadow-xl border border-slate-100 flex items-center gap-8 px-10">
        <div className="space-y-1">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Buscar Empleado:</p>
          <Select onValueChange={setFiltroEmpleado} value={filtroEmpleado}>
            <SelectTrigger className="w-[250px] border-none font-bold text-xs text-slate-700 h-8 p-0 focus:ring-0 uppercase">
              <SelectValue placeholder="Seleccionar" />
            </SelectTrigger>
            <SelectContent>
              {listaNombres.map(nombre => (
                <SelectItem key={nombre} value={nombre} className="font-bold uppercase text-[11px]">
                  {nombre === "todos" ? "Toda la Planilla" : nombre}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  );
}
