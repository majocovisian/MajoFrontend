import * as React from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MESES_DOCUMENTOS } from "../constants/documento.constants";
import type { Equipo } from "@/types/equipo.types";

interface Props {
  equipos: Equipo[];
  supervisores?: { id: string; nombre: string }[];
  filtroMes: string;
  setFiltroMes: (val: string) => void;
  filtroSupervisor: string;
  setFiltroSupervisor: (val: string) => void;
  filtroOrigen: string;
  setFiltroOrigen: (val: string) => void;
}

export function DocumentosFilters({
  equipos,
  supervisores = [],
  filtroMes,
  setFiltroMes,
  filtroSupervisor,
  setFiltroSupervisor,
  filtroOrigen,
  setFiltroOrigen,
}: Props) {
  return (
    <div className="w-full rounded-3xl border border-slate-200 bg-white p-5 text-left shadow-sm dark:border-slate-700 dark:bg-slate-900">
      <div className="grid grid-cols-1 items-end gap-4 md:grid-cols-3">
        <div className="space-y-2">
          <label className="ml-1 text-[10px] font-black uppercase tracking-widest text-slate-400">Supervisor:</label>
          <Select onValueChange={setFiltroSupervisor} defaultValue={filtroSupervisor}>
            <SelectTrigger className="h-11 w-full rounded-2xl border-slate-200 bg-white font-bold dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
              <SelectValue placeholder="Todos" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todos los supervisores</SelectItem>
              {(supervisores.length > 0 ? supervisores : equipos.map((equipo) => ({ id: equipo.supervisor.id, nombre: `${equipo.supervisor.nombre} · ${equipo.nombre}` }))).map((supervisor) => (
                <SelectItem key={supervisor.id} value={supervisor.id}>
                  {supervisor.nombre}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <label className="ml-1 text-[10px] font-black uppercase tracking-widest text-slate-400">Periodo / Mes:</label>
          <Select onValueChange={setFiltroMes} defaultValue={filtroMes}>
            <SelectTrigger className="h-11 w-full rounded-2xl border-slate-200 bg-white font-bold dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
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
        <div className="space-y-2">
          <label className="ml-1 text-[10px] font-black uppercase tracking-widest text-slate-400">Origen:</label>
          <Select onValueChange={setFiltroOrigen} defaultValue={filtroOrigen}>
            <SelectTrigger className="h-11 w-full rounded-2xl border-slate-200 bg-white font-bold dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
              <SelectValue placeholder="Cualquier origen" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todos</SelectItem>
              <SelectItem value="admin">Subidos por admin</SelectItem>
              <SelectItem value="supervisor">Subidos por supervisor</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  );
}
