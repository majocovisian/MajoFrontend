import * as React from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supervisores } from "@/mocks/chat.mock";
import { MESES_DOCUMENTOS } from "../constants/documento.constants";

interface Props {
  filtroMes: string;
  setFiltroMes: (val: string) => void;
  filtroSupervisor: string;
  setFiltroSupervisor: (val: string) => void;
}

export function DocumentosFilters({ filtroMes, setFiltroMes, filtroSupervisor, setFiltroSupervisor }: Props) {
  return (
    <div className="bg-white/90 backdrop-blur-md rounded-2xl shadow-xl p-6 w-full border border-slate-200 text-left">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-end">
        <div className="space-y-2">
          <label className="text-xs font-black text-slate-500 uppercase tracking-widest ml-1">Supervisor:</label>
          <Select onValueChange={setFiltroSupervisor} defaultValue={filtroSupervisor}>
            <SelectTrigger className="w-full bg-white border-slate-200 h-12 rounded-xl font-bold">
              <SelectValue placeholder="Todos" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todos los supervisores</SelectItem>
              {supervisores.map((sup: {id: string; nombre: string}) => (
                <SelectItem key={sup.id} value={sup.id}>{sup.nombre}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <label className="text-xs font-black text-slate-500 uppercase tracking-widest ml-1">Periodo / Mes:</label>
          <Select onValueChange={setFiltroMes} defaultValue={filtroMes}>
            <SelectTrigger className="w-full bg-white border-slate-200 h-12 rounded-xl font-bold">
              <SelectValue placeholder="Cualquier mes" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Cualquier mes</SelectItem>
              {MESES_DOCUMENTOS.map(m => (
                <SelectItem key={m.id} value={m.id}>{m.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  );
}
