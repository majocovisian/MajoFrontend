// src/features/equipos/components/EquipoFormModal.tsx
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
import type {
  Equipo,
  EquipoFormInput,
  EstadoEquipo,
  MiembroEquipoDetalle,
  SupervisorEquipo,
} from "@/types/equipo.types";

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

export function EquipoFormModal({
  isOpen,
  onClose,
  equipo,
  campanias,
  supervisores,
  empleados,
  equipos,
  onSave,
}: Props) {
  // ✅ ESTADO INICIAL SEGURO CON FALLBACKS
  const [form, setForm] = React.useState<EquipoFormInput>({
    nombre: "",
    campania: campanias[0] || "",
    estado: "Activo",
    supervisorId: supervisores[0]?.id || "",
    objetivo: "",
    descripcion: "",
    turno: "Mañana",
    ubicacion: "Lima",
    miembroIds: [],
  });

  const [memberSearch, setMemberSearch] = React.useState("");
  const [memberFilter, setMemberFilter] =
    React.useState<MemberFilter>("disponibles");

  // ✅ SINCRONIZAR FORMULARIO CUANDO CAMBIAN LAS PROPS O EL EQUIPO A EDITAR
  React.useEffect(() => {
    if (!isOpen) return;

    setForm({
      nombre: equipo?.nombre ?? "",
      // ❌ ELIMINADO: codigo ya no es parte del form
      campania: equipo?.campania ?? campanias[0] ?? "",
      estado: equipo?.estado ?? "Activo",
      supervisorId: equipo?.supervisor?.id ?? supervisores[0]?.id ?? "",
      objetivo: equipo?.objetivo ?? "",
      descripcion: equipo?.descripcion ?? "",
      turno: equipo?.turno ?? "Mañana",
      ubicacion: equipo?.ubicacion ?? "Lima",
      miembroIds: equipo?.miembros?.map((m) => m.id) ?? [],
    });
  }, [isOpen, equipo, campanias, supervisores]);

  const update = <K extends keyof EquipoFormInput>(
    key: K,
    value: EquipoFormInput[K],
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  // Mapa de empleados asignados a otros equipos
  const assignedTeamByEmployee = React.useMemo(() => {
    const entries = new Map<number, string>();
    equipos.forEach((team) => {
      team.miembros?.forEach((miembro) => {
        if (team.id !== equipo?.id) {
          entries.set(miembro.id, team.nombre);
        }
      });
    });
    return entries;
  }, [equipo?.id, equipos]);

  const toggleMember = (memberId: number) => {
    if (assignedTeamByEmployee.has(memberId)) return;

    setForm((prev) => ({
      ...prev,
      miembroIds: prev.miembroIds.includes(memberId)
        ? prev.miembroIds.filter((id) => id !== memberId)
        : [...prev.miembroIds, memberId],
    }));
  };

  const visibleEmployees = React.useMemo(() => {
    const query = memberSearch.trim().toLowerCase();
    const safeEmpleados = empleados || [];

    return safeEmpleados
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
        return (
          new Date(b.fechaRegistro).getTime() -
          new Date(a.fechaRegistro).getTime()
        );
      });
  }, [assignedTeamByEmployee, empleados, memberFilter, memberSearch]);

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="w-[min(980px,calc(100vw-2rem))]! max-w-[min(980px,calc(100vw-2rem))]! overflow-hidden rounded-md p-0 sm:max-w-[min(980px,calc(100vw-2rem))]!">
        <DialogHeader className="border-b border-slate-200 bg-slate-50 px-6 py-4 text-left dark:border-slate-800 dark:bg-slate-900">
          <DialogTitle className="flex items-center gap-2 text-lg font-black uppercase text-[#004a99]">
            <PlusCircle size={20} />
            {equipo ? "Editar equipo" : "Nuevo equipo"}
          </DialogTitle>
          <DialogDescription>
            Define supervisor, campaña, objetivo operativo y datos principales
            del equipo.
          </DialogDescription>
        </DialogHeader>

        <div className="grid max-h-[70vh] gap-4 overflow-y-auto p-6 lg:grid-cols-[1fr_360px]">
          {/* COLUMNA IZQUIERDA: DATOS DEL EQUIPO */}
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Nombre">
              <Input
                value={form.nombre}
                onChange={(e) => update("nombre", e.target.value)}
                placeholder="Ej: Ventas Lima Norte"
              />
            </Field>

            {/* ❌ ELIMINADO: Campo Código (se genera automático en backend) */}

            <Field label="Supervisor">
              <Select
                value={form.supervisorId}
                onValueChange={(v) => update("supervisorId", v)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Seleccionar supervisor" />
                </SelectTrigger>
                <SelectContent>
                  {(supervisores || []).map((s) => (
                    <SelectItem key={s.id} value={s.id}>
                      {s.nombre}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>

            <Field label="Campaña">
              <Select
                value={form.campania}
                onValueChange={(v) => update("campania", v)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Seleccionar campaña" />
                </SelectTrigger>
                <SelectContent>
                  {(campanias || []).map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>

            <Field label="Estado">
              <Select
                value={form.estado}
                onValueChange={(v) => update("estado", v as EstadoEquipo)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {estados.map((e) => (
                    <SelectItem key={e} value={e}>
                      {e}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>

            <Field label="Turno">
              <Input
                value={form.turno}
                onChange={(e) => update("turno", e.target.value)}
              />
            </Field>

            <Field label="Ubicación" className="md:col-span-2">
              <Input
                value={form.ubicacion}
                onChange={(e) => update("ubicacion", e.target.value)}
              />
            </Field>

            <Field label="Objetivo" className="md:col-span-2">
              <Textarea
                className="min-h-20"
                value={form.objetivo}
                onChange={(e) => update("objetivo", e.target.value)}
              />
            </Field>

            <Field label="Descripción" className="md:col-span-2">
              <Textarea
                className="min-h-24"
                value={form.descripcion}
                onChange={(e) => update("descripcion", e.target.value)}
              />
            </Field>
          </div>

          {/* COLUMNA DERECHA: SELECCIÓN DE MIEMBROS */}
          <section className="rounded-md border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-3 flex items-center justify-between gap-3">
              <div>
                <p className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-[#004a99]">
                  <UsersRound size={13} /> Integrantes
                </p>
                <p className="mt-1 text-xs font-semibold text-slate-500">
                  Un empleado solo puede estar en un equipo.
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
                  onChange={(e) => setMemberSearch(e.target.value)}
                  placeholder="Buscar empleado..."
                  className="pl-9 text-xs font-semibold"
                />
              </div>
              <Select
                value={memberFilter}
                onValueChange={(v) => setMemberFilter(v as MemberFilter)}
              >
                <SelectTrigger className="h-9 w-full text-xs font-black uppercase">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(memberFilterOptions).map(([val, lbl]) => (
                    <SelectItem key={val} value={val}>
                      {lbl}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="max-h-107.5 space-y-2 overflow-y-auto pr-1">
              {visibleEmployees.map((emp) => {
                const assignedTeam = assignedTeamByEmployee.get(emp.id);
                const checked = form.miembroIds.includes(emp.id);

                return (
                  <button
                    key={emp.id}
                    type="button"
                    disabled={Boolean(assignedTeam)}
                    onClick={() => toggleMember(emp.id)}
                    className={`flex w-full items-start gap-3 rounded-md border p-3 text-left transition-colors ${
                      checked
                        ? "border-[#004a99]/30 bg-[#004a99]/10"
                        : "border-slate-200 bg-white hover:border-[#004a99]/20"
                    } disabled:cursor-not-allowed disabled:opacity-55 dark:border-slate-800 dark:bg-slate-950`}
                  >
                    <span
                      className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md ${checked ? "bg-[#004a99] text-white" : "bg-slate-100 text-slate-400"}`}
                    >
                      <UserPlus size={15} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-xs font-black uppercase text-slate-900 dark:text-white">
                        {emp.nombre}
                      </span>
                      <span className="mt-1 block text-[10px] font-bold uppercase tracking-widest text-slate-400">
                        {emp.codigo} · {emp.puesto}
                      </span>
                      {assignedTeam && (
                        <span className="mt-1 block text-[10px] font-black uppercase text-red-500">
                          Asignado a: {assignedTeam}
                        </span>
                      )}
                    </span>
                  </button>
                );
              })}

              {visibleEmployees.length === 0 && (
                <div className="rounded-md border border-dashed border-slate-300 bg-white p-4 text-center text-xs font-bold text-slate-500 dark:border-slate-700 dark:bg-slate-950">
                  No se encontraron empleados.
                </div>
              )}
            </div>
          </section>
        </div>

        <div className="flex justify-end gap-2 border-t border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900">
          <Button variant="outline" onClick={onClose}>
            Cancelar
          </Button>
          <Button
            className="bg-[#004a99] font-black uppercase text-white hover:bg-[#0061bd]"
            onClick={() => onSave(form)}
            disabled={!form.nombre || !form.campania || !form.supervisorId}
          >
            Guardar equipo
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function Field({
  label,
  className,
  children,
}: {
  label: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={className}>
      <Label className="mb-2 text-[10px] font-black uppercase tracking-widest text-slate-400">
        {label}
      </Label>
      {children}
    </div>
  );
}
