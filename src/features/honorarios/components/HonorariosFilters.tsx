import * as React from "react";
import { DownloadCloud } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from "@/components/ui/select";

interface Props {
  filtroEmpleado: string;
  setFiltroEmpleado: (val: string) => void;
  filtroMes: string;
  setFiltroMes: (val: string) => void;
  listaEmpleados: string[];
  listaMeses: string[];
}

export function HonorariosFilters({ filtroEmpleado, setFiltroEmpleado, filtroMes, setFiltroMes, listaEmpleados, listaMeses }: Props) {
  return (
    <div className="flex items-center gap-5 justify-center mb-10 text-left">
      <div className="bg-white rounded-2xl p-4 shadow-xl border border-slate-100 flex items-center gap-8 px-10">
        <div className="space-y-1">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Empleado:</p>
          <Select onValueChange={setFiltroEmpleado} value={filtroEmpleado}>
            <SelectTrigger className="w-[220px] border-none font-bold text-xs text-slate-700 h-8 p-0 focus:ring-0 uppercase">
              <SelectValue placeholder="Seleccionar" />
            </SelectTrigger>
            <SelectContent>
              {listaEmpleados.map(emp => (
                <SelectItem key={emp} value={emp} className="font-bold uppercase text-[11px]">
                  {emp === "todos" ? "Todos los integrantes" : emp}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="h-8 w-[1px] bg-slate-200" />
        <div className="space-y-1">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Mes:</p>
          <Select onValueChange={setFiltroMes} value={filtroMes}>
            <SelectTrigger className="w-[160px] border-none font-bold text-xs text-slate-700 h-8 p-0 focus:ring-0">
              <SelectValue placeholder="Seleccionar" />
            </SelectTrigger>
            <SelectContent>
              {listaMeses.map(mes => (
                <SelectItem key={mes} value={mes} className="font-bold uppercase text-[11px]">
                  {mes === "todos" ? "Todos los meses" : `Mes ${mes}`}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      <Button className="bg-[#004a99] hover:bg-[#003366] text-white gap-2 font-[1000] uppercase text-[10px] h-12 px-6 rounded-2xl shadow-lg transition-transform active:scale-95">
        <DownloadCloud size={18} /> Descarga Masiva
      </Button>
    </div>
  );
}
