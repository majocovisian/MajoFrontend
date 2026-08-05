// src/features/equipos/components/EquipoFormModal.tsx
"use client";

import * as React from "react";
import {
  PlusCircle,
  Search,
  UserPlus,
  UsersRound,
  UserMinus,
  ChevronUp,
  ArrowRightLeft,
} from "lucide-react";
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
  const isEditing = Boolean(equipo);

  const [form, setForm] = React.useState<EquipoFormInput>({
    nombre: "",
    campania: campanias[0] || "",
    estado: "Activo",
    supervisorId: supervisores[0]?.id || "",
    objetivo: "",
    descripcion: "",
    turno: "",
    ubicacion: "",
    miembroIds: [],
  });

  // Estado para el panel de "Agregar miembros" en modo edición
  const [showAddPanel, setShowAddPanel] = React.useState(false);
  const [addSearch, setAddSearch] = React.useState("");

  // Sincronizar formulario
  React.useEffect(() => {
    if (!isOpen) return;

    const supId = equipo?.supervisor?.id ?? "";
    const supExists = supervisores.some((s) => s.id === supId);
    const resolvedSupId = supExists ? supId : (supervisores[0]?.id ?? "");

    setForm({
      nombre: equipo?.nombre ?? "",
      campania: equipo?.campania ?? campanias[0] ?? "",
      estado: equipo?.estado ?? "Activo",
      supervisorId: resolvedSupId,
      objetivo: equipo?.objetivo ?? "",
      descripcion: equipo?.descripcion ?? "",
      turno: equipo?.turno ?? "",
      ubicacion: equipo?.ubicacion ?? "",
      miembroIds: equipo?.miembros?.map((m) => m.id) ?? [],
    });

    setShowAddPanel(false);
    setAddSearch("");
  }, [isOpen, equipo, campanias, supervisores]);

  const update = <K extends keyof EquipoFormInput>(
    key: K,
    value: EquipoFormInput[K],
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const toggleMember = (memberId: number) => {
    setForm((prev) => ({
      ...prev,
      miembroIds: prev.miembroIds.includes(memberId)
        ? prev.miembroIds.filter((id) => id !== memberId)
        : [...prev.miembroIds, memberId],
    }));
  };

  const removeMember = (memberId: number) => {
    setForm((prev) => ({
      ...prev,
      miembroIds: prev.miembroIds.filter((id) => id !== memberId),
    }));
  };

  // Miembros actuales del equipo (para modo edición)
  const currentMembers = React.useMemo(() => {
    return (empleados || []).filter((emp) => form.miembroIds.includes(emp.id));
  }, [empleados, form.miembroIds]);

  // Empleados disponibles para agregar (excluyendo los que ya están)
  const availableToAdd = React.useMemo(() => {
    const query = addSearch.trim().toLowerCase();
    return (empleados || [])
      .filter((emp) => !form.miembroIds.includes(emp.id))
      .filter((emp) => {
        if (!query) return true;
        return [emp.nombre, emp.puesto, emp.equipoActual ?? ""]
          .join(" ")
          .toLowerCase()
          .includes(query);
      })
      .sort((a, b) => {
        // Sin equipo primero
        const aHasTeam = Boolean(a.equipoActual);
        const bHasTeam = Boolean(b.equipoActual);
        if (aHasTeam !== bHasTeam) return aHasTeam ? 1 : -1;
        return a.nombre.localeCompare(b.nombre);
      });
  }, [empleados, form.miembroIds, addSearch]);

  // Para modo CREAR: todos los empleados ordenados
  const allEmployeesForCreate = React.useMemo(() => {
    return (empleados || []).sort((a, b) => {
      const aChecked = form.miembroIds.includes(a.id);
      const bChecked = form.miembroIds.includes(b.id);
      if (aChecked !== bChecked) return aChecked ? -1 : 1;
      const aHasTeam = Boolean(a.equipoActual) && !aChecked;
      const bHasTeam = Boolean(b.equipoActual) && !bChecked;
      if (aHasTeam !== bHasTeam) return aHasTeam ? 1 : -1;
      return a.nombre.localeCompare(b.nombre);
    });
  }, [empleados, form.miembroIds]);

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="w-[min(980px,calc(100vw-2rem))]! max-w-[min(980px,calc(100vw-2rem))]! overflow-hidden rounded-xl p-0 sm:max-w-[min(980px,calc(100vw-2rem))]!">
        <DialogHeader className="border-b border-slate-200 bg-slate-50 px-6 py-4 text-left dark:border-slate-800 dark:bg-slate-900">
          <DialogTitle className="flex items-center gap-2 text-lg font-black uppercase text-[#004a99]">
            <PlusCircle size={20} />
            {isEditing ? "Editar Equipo" : "Nuevo Equipo"}
          </DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Modifica los datos del equipo y gestiona sus integrantes."
              : "Define supervisor, campaña, objetivo operativo y datos principales del equipo."}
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
                placeholder="Ej: Mañana, Tarde, Noche"
              />
            </Field>

            <Field label="Ubicación" className="md:col-span-2">
              <Input
                value={form.ubicacion}
                onChange={(e) => update("ubicacion", e.target.value)}
                placeholder="Ej: Lima, Piso 3"
              />
            </Field>

            <Field label="Objetivo" className="md:col-span-2">
              <Textarea
                className="min-h-20"
                value={form.objetivo}
                onChange={(e) => update("objetivo", e.target.value)}
                placeholder="Objetivo operativo del equipo..."
              />
            </Field>

            <Field label="Descripción" className="md:col-span-2">
              <Textarea
                className="min-h-24"
                value={form.descripcion}
                onChange={(e) => update("descripcion", e.target.value)}
                placeholder="Descripción adicional..."
              />
            </Field>
          </div>

          {/* COLUMNA DERECHA: MIEMBROS */}
          <section className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-3 flex items-center justify-between gap-3">
              <div>
                <p className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-[#004a99]">
                  <UsersRound size={13} /> Integrantes
                </p>
                <p className="mt-1 text-xs font-semibold text-slate-500">
                  {isEditing
                    ? "Miembros actuales del equipo."
                    : "Selecciona los miembros del equipo."}
                </p>
              </div>
              <span className="rounded-md bg-[#004a99]/10 px-2 py-1 text-[10px] font-black text-[#004a99]">
                {form.miembroIds.length}
              </span>
            </div>

            {/* ─── MODO EDICIÓN: Lista de miembros actuales + botón agregar ─── */}
            {isEditing ? (
              <>
                {/* Miembros actuales */}
                <div className="max-h-80 space-y-2 overflow-y-auto pr-1">
                  {currentMembers.length === 0 ? (
                    <div className="rounded-md border border-dashed border-slate-300 bg-white p-4 text-center text-xs font-bold text-slate-500 dark:border-slate-700 dark:bg-slate-950">
                      No hay miembros asignados.
                    </div>
                  ) : (
                    currentMembers.map((emp) => (
                      <div
                        key={emp.id}
                        className="flex items-center gap-3 rounded-md border border-[#004a99]/20 bg-[#004a99]/5 p-3"
                      >
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#004a99] text-white">
                          <UserPlus size={15} />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-xs font-black text-slate-900 dark:text-white">
                            {emp.nombre}
                          </span>
                          <span className="text-[10px] font-bold text-slate-400">
                            {emp.puesto}
                          </span>
                        </span>
                        <button
                          type="button"
                          onClick={() => removeMember(emp.id)}
                          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-slate-400 hover:bg-red-50 hover:text-red-500 transition-colors"
                          title="Quitar del equipo"
                        >
                          <UserMinus size={14} />
                        </button>
                      </div>
                    ))
                  )}
                </div>

                {/* Botón Agregar Miembros */}
                <div className="mt-3">
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full border-dashed border-[#004a99]/30 text-[#004a99] font-bold text-[10px] h-10 rounded-lg uppercase tracking-wider hover:bg-[#004a99]/5"
                    onClick={() => setShowAddPanel(!showAddPanel)}
                  >
                    {showAddPanel ? (
                      <>
                        <ChevronUp size={14} className="mr-2" /> Cerrar Panel
                      </>
                    ) : (
                      <>
                        <UserPlus size={14} className="mr-2" /> Agregar Miembros
                      </>
                    )}
                  </Button>
                </div>

                {/* Panel de Agregar */}
                {showAddPanel && (
                  <div className="mt-3 rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-950 space-y-3">
                    <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">
                      Empleados disponibles para agregar
                    </p>
                    <div className="relative">
                      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <Input
                        value={addSearch}
                        onChange={(e) => setAddSearch(e.target.value)}
                        placeholder="Buscar empleado..."
                        className="pl-9 text-xs font-semibold h-9"
                      />
                    </div>
                    <div className="max-h-60 space-y-2 overflow-y-auto pr-1">
                      {availableToAdd.length === 0 ? (
                        <div className="rounded-md border border-dashed border-slate-300 bg-slate-50 p-3 text-center text-xs font-bold text-slate-500">
                          No hay empleados disponibles.
                        </div>
                      ) : (
                        availableToAdd.map((emp) => (
                          <button
                            key={emp.id}
                            type="button"
                            onClick={() => toggleMember(emp.id)}
                            className="flex w-full items-start gap-3 rounded-md border border-slate-200 bg-white p-3 text-left transition-colors hover:border-[#004a99]/20 dark:border-slate-800 dark:bg-slate-950"
                          >
                            <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-slate-100 text-slate-400">
                              <UserPlus size={15} />
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-xs font-black text-slate-900 dark:text-white">
                                {emp.nombre}
                              </span>
                              <span className="mt-1 flex items-center gap-1.5">
                                {emp.equipoActual ? (
                                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[9px] font-black uppercase text-amber-700 dark:bg-amber-900/30 dark:text-amber-400">
                                    <ArrowRightLeft size={9} />
                                    {emp.equipoActual}
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center rounded-full bg-emerald-100 px-2 py-0.5 text-[9px] font-black uppercase text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400">
                                    Disponible
                                  </span>
                                )}
                                <span className="text-[10px] font-bold text-slate-400">
                                  {emp.puesto}
                                </span>
                              </span>
                            </span>
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </>
            ) : (
              /* ─── MODO CREAR: Lista completa de empleados ─── */
              <>
                <div className="max-h-107.5 space-y-2 overflow-y-auto pr-1">
                  {allEmployeesForCreate.map((emp) => {
                    const checked = form.miembroIds.includes(emp.id);

                    return (
                      <button
                        key={emp.id}
                        type="button"
                        onClick={() => toggleMember(emp.id)}
                        className={`flex w-full items-start gap-3 rounded-md border p-3 text-left transition-colors ${
                          checked
                            ? "border-[#004a99]/30 bg-[#004a99]/10"
                            : emp.equipoActual
                              ? "border-amber-200 bg-amber-50/50 hover:border-[#004a99]/20 dark:border-amber-800/30 dark:bg-amber-950/20"
                              : "border-slate-200 bg-white hover:border-[#004a99]/20 dark:border-slate-800 dark:bg-slate-950"
                        }`}
                      >
                        <span
                          className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md ${checked ? "bg-[#004a99] text-white" : "bg-slate-100 text-slate-400"}`}
                        >
                          <UserPlus size={15} />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-xs font-black text-slate-900 dark:text-white">
                            {emp.nombre}
                          </span>
                          <span className="mt-1 flex items-center gap-1.5">
                            {emp.equipoActual ? (
                              <span className="inline-flex items-center rounded-full bg-amber-100 px-2 py-0.5 text-[9px] font-black uppercase text-amber-700 dark:bg-amber-900/30 dark:text-amber-400">
                                {emp.equipoActual}
                              </span>
                            ) : (
                              <span className="inline-flex items-center rounded-full bg-slate-100 px-2 py-0.5 text-[9px] font-black uppercase text-slate-400 dark:bg-slate-800 dark:text-slate-500">
                                Sin equipo
                              </span>
                            )}
                            <span className="text-[10px] font-bold text-slate-400">
                              {emp.puesto}
                            </span>
                          </span>
                        </span>
                      </button>
                    );
                  })}

                  {allEmployeesForCreate.length === 0 && (
                    <div className="rounded-md border border-dashed border-slate-300 bg-white p-4 text-center text-xs font-bold text-slate-500 dark:border-slate-700 dark:bg-slate-950">
                      No se encontraron empleados.
                    </div>
                  )}
                </div>
              </>
            )}
          </section>
        </div>

        <div className="flex justify-end gap-2 border-t border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900">
          <Button
            variant="outline"
            onClick={onClose}
            className="rounded-lg font-bold text-xs"
          >
            Cancelar
          </Button>
          <Button
            className="bg-[#004a99] font-black uppercase text-white hover:bg-[#003a7a] rounded-lg text-xs"
            onClick={() => onSave(form)}
            disabled={!form.nombre.trim() || !form.campania}
          >
            {isEditing ? "Guardar Cambios" : "Crear Equipo"}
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
