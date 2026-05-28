"use client";

import * as React from "react";
import { PlusCircle, Search, UserPlus, UsersRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { Equipo, EquipoFormInput, EstadoEquipo, MiembroEquipoDetalle, SupervisorEquipo } from "@/types/equipo.types";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  equipo?: Equipo | null;
  campanias: string[];
  supervisores: SupervisorEquipo[];
  empleados: MiembroEquipoDetalle[];
  equipos: Equipo[];
  onSave: (input: EquipoFormInput) => void;
}

const estados: EstadoEquipo[] = ["Activo", "En Pausa", "Reestructuración"];
const memberFilterOptions = {
  disponibles: "Disponibles",
  todos: "Todos",
  asignados: "Con equipo",
} as const;

type MemberFilter = keyof typeof memberFilterOptions;

function buildInitial(equipo: Equipo | null | undefined, campanias: string[], supervisores: SupervisorEquipo[]): EquipoFormInput {
  return {
    nombre: equipo?.nombre ?? "",
    codigo: equipo?.codigo ?? "",
    campania: equipo?.campania ?? campanias[0] ?? "Vodafone",
    estado: equipo?.estado ?? "Activo",
    supervisorId: equipo?.supervisor.id ?? supervisores[0]?.id ?? "",
    objetivo: equipo?.objetivo ?? "",
    descripcion: equipo?.descripcion ?? "",
    turno: equipo?.turno ?? "Mañana",
    ubicacion: equipo?.ubicacion ?? "Lima",
    miembroIds: equipo?.miembros.map((miembro) => miembro.id) ?? [],
  };
}

export function EquipoFormModal({ isOpen, onClose, equipo, campanias, supervisores, empleados, equipos, onSave }: Props) {
  const [form, setForm] = React.useState<EquipoFormInput>(() => buildInitial(equipo, campanias, supervisores));
  const [memberSearch, setMemberSearch] = React.useState("");
  const [memberFilter, setMemberFilter] = React.useState<MemberFilter>("disponibles");

  const update = <K extends keyof EquipoFormInput>(key: K, value: EquipoFormInput[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const assignedTeamByEmployee = React.useMemo(() => {
    const entries = new Map<number, string>();
    equipos.forEach((team) => {
      team.miembros.forEach((miembro) => {
        if (team.id !== equipo?.id) entries.set(miembro.id, team.nombre);
      });
    });
    return entries;
  }, [equipo?.id, equipos]);

  const toggleMember = (memberId: number) => {
    const isAssignedElsewhere = assignedTeamByEmployee.has(memberId);
    if (isAssignedElsewhere) return;
    setForm((prev) => ({
      ...prev,
      miembroIds: prev.miembroIds.includes(memberId)
        ? prev.miembroIds.filter((id) => id !== memberId)
        : [...prev.miembroIds, memberId],
    }));
  };

  const visibleEmployees = React.useMemo(() => {
    const query = memberSearch.trim().toLowerCase();

    return empleados
      .filter((empleado) => {
        const assignedTeam = assignedTeamByEmployee.get(empleado.id);
        const matchesQuery = [
          empleado.nombre,
          empleado.codigo,
          empleado.puesto,
          empleado.campania,
          assignedTeam ?? "",
        ]
          .join(" ")
          .toLowerCase()
          .includes(query);

        if (!matchesQuery) return false;
        if (memberFilter === "disponibles") return !assignedTeam;
        if (memberFilter === "asignados") return Boolean(assignedTeam);
        return true;
      })
      .sort((a, b) => {
        const aAssigned = assignedTeamByEmployee.has(a.id);
        const bAssigned = assignedTeamByEmployee.has(b.id);
        if (aAssigned !== bAssigned) return aAssigned ? 1 : -1;
        return new Date(b.fechaRegistro).getTime() - new Date(a.fechaRegistro).getTime();
      });
  }, [assignedTeamByEmployee, empleados, memberFilter, memberSearch]);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="!w-[min(980px,calc(100vw-2rem))] !max-w-[min(980px,calc(100vw-2rem))] overflow-hidden rounded-md p-0 sm:!max-w-[min(980px,calc(100vw-2rem))]">
        <DialogHeader className="border-b border-slate-200 bg-slate-50 px-6 py-4 text-left dark:border-slate-800 dark:bg-slate-900">
          <DialogTitle className="flex items-center gap-2 text-lg font-black uppercase text-[#004a99]">
            <PlusCircle size={20} />
            {equipo ? "Editar equipo" : "Nuevo equipo"}
          </DialogTitle>
          <DialogDescription>
            Define supervisor, campaña, objetivo operativo y datos principales del equipo.
          </DialogDescription>
        </DialogHeader>

        <div className="grid max-h-[70vh] gap-4 overflow-y-auto p-6 lg:grid-cols-[1fr_360px]">
          <div className="grid gap-4 md:grid-cols-2">
          <Field label="Nombre">
            <Input value={form.nombre} onChange={(event) => update("nombre", event.target.value)} />
          </Field>
          <Field label="Código">
            <Input value={form.codigo} onChange={(event) => update("codigo", event.target.value)} />
          </Field>
          <Field label="Supervisor">
            <Select value={form.supervisorId} onValueChange={(value) => update("supervisorId", value)}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {supervisores.map((supervisor) => (
                  <SelectItem key={supervisor.id} value={supervisor.id}>
                    {supervisor.nombre}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field label="Campaña">
            <Select value={form.campania} onValueChange={(value) => update("campania", value)}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {campanias.map((campania) => (
                  <SelectItem key={campania} value={campania}>
                    {campania}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field label="Estado">
            <Select value={form.estado} onValueChange={(value) => update("estado", value as EstadoEquipo)}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {estados.map((estado) => (
                  <SelectItem key={estado} value={estado}>
                    {estado}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field label="Turno">
            <Input value={form.turno} onChange={(event) => update("turno", event.target.value)} />
          </Field>
          <Field label="Ubicación" className="md:col-span-2">
            <Input value={form.ubicacion} onChange={(event) => update("ubicacion", event.target.value)} />
          </Field>
          <Field label="Objetivo" className="md:col-span-2">
            <Textarea className="min-h-20" value={form.objetivo} onChange={(event) => update("objetivo", event.target.value)} />
          </Field>
          <Field label="Descripción" className="md:col-span-2">
            <Textarea className="min-h-24" value={form.descripcion} onChange={(event) => update("descripcion", event.target.value)} />
          </Field>
          </div>

          <section className="rounded-md border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-3 flex items-center justify-between gap-3">
              <div>
                <p className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-[#004a99]">
                  <UsersRound size={13} />
                  Integrantes
                </p>
                <p className="mt-1 text-xs font-semibold text-slate-500">
                  Un empleado solo puede estar en un equipo. Supervisores pueden repetirse.
                </p>
              </div>
              <span className="rounded-md bg-[#004a99]/10 px-2 py-1 text-[10px] font-black text-[#004a99]">
                {form.miembroIds.length}
              </span>
            </div>

            <div className="mb-3 grid gap-2">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <Input
                  value={memberSearch}
                  onChange={(event) => setMemberSearch(event.target.value)}
                  placeholder="Buscar por nombre, código, puesto o campaña..."
                  className="pl-9 text-xs font-semibold"
                />
              </div>
              <Select value={memberFilter} onValueChange={(value) => setMemberFilter(value as MemberFilter)}>
                <SelectTrigger className="h-9 w-full text-xs font-black uppercase">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(memberFilterOptions).map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                Nuevos sin equipo primero · asignados al final
              </p>
            </div>

            <div className="max-h-[430px] space-y-2 overflow-y-auto pr-1">
              {visibleEmployees.map((empleado) => {
                const assignedTeam = assignedTeamByEmployee.get(empleado.id);
                const checked = form.miembroIds.includes(empleado.id);
                return (
                  <button
                    key={empleado.id}
                    type="button"
                    disabled={Boolean(assignedTeam)}
                    onClick={() => toggleMember(empleado.id)}
                    className={`flex w-full items-start gap-3 rounded-md border p-3 text-left transition-colors ${
                      checked
                        ? "border-[#004a99]/30 bg-[#004a99]/10"
                        : "border-slate-200 bg-white hover:border-[#004a99]/20 hover:bg-white"
                    } disabled:cursor-not-allowed disabled:opacity-55 dark:border-slate-800 dark:bg-slate-950`}
                  >
                    <span className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md ${checked ? "bg-[#004a99] text-white" : "bg-slate-100 text-slate-400"}`}>
                      <UserPlus size={15} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-xs font-black uppercase text-slate-900 dark:text-white">
                        {empleado.nombre}
                      </span>
                      <span className="mt-1 block text-[10px] font-bold uppercase tracking-widest text-slate-400">
                        {empleado.codigo} · {empleado.puesto}
                      </span>
                      <span className="mt-1 block text-[10px] font-bold uppercase tracking-widest text-slate-400">
                        Registro {empleado.fechaRegistro} · {empleado.campania}
                      </span>
                      {assignedTeam && (
                        <span className="mt-1 block text-[10px] font-black uppercase text-red-500">
                          Ya pertenece a {assignedTeam}
                        </span>
                      )}
                    </span>
                  </button>
                );
              })}
              {visibleEmployees.length === 0 && (
                <div className="rounded-md border border-dashed border-slate-300 bg-white p-4 text-center text-xs font-bold text-slate-500 dark:border-slate-700 dark:bg-slate-950">
                  No se encontraron empleados con esos filtros.
                </div>
              )}
            </div>
          </section>
        </div>

        <div className="flex justify-end gap-2 border-t border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900">
          <Button variant="outline" className="rounded-md font-bold" onClick={onClose}>
            Cancelar
          </Button>
          <Button
            className="rounded-md bg-[#004a99] font-black uppercase text-white hover:bg-[#0061bd]"
            onClick={() => onSave(form)}
            disabled={!form.nombre || !form.codigo || !form.objetivo}
          >
            Guardar equipo
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function Field({ label, className, children }: { label: string; className?: string; children: React.ReactNode }) {
  return (
    <div className={className}>
      <Label className="mb-2 text-[10px] font-black uppercase tracking-widest text-slate-400">
        {label}
      </Label>
      {children}
    </div>
  );
}
