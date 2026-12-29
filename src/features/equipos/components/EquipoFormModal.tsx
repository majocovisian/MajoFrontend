"use client";
import { EtiquetaVendedorVodafone } from "@/components/shared/EtiquetaVendedorVodafone";
import * as React from "react";
import {
  PlusCircle,
  Search,
  UserPlus,
  UsersRound,
  UserMinus,
  ArrowRightLeft,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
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
import { getAvatarUrl, getInitials } from "@/lib/media";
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
  supervisores: SupervisorEquipo[];
  empleados: MiembroEquipoDetalle[];
  equipos: Equipo[];
  onSave: (input: EquipoFormInput) => void;
}

const estados: EstadoEquipo[] = ["Activo", "Inactivo"];

export function EquipoFormModal({
  isOpen,
  onClose,
  equipo,
  supervisores,
  empleados,
  equipos,
  onSave,
}: Props) {
  const isEditing = Boolean(equipo);
  const [form, setForm] = React.useState<EquipoFormInput>({
    nombre: "",
    estado: "Activo",
    supervisorId: supervisores[0]?.id || "",
    objetivo: "",
    descripcion: "",
    turno: "",
    ubicacion: "",
    miembroIds: [],
  });

  const [addSearch, setAddSearch] = React.useState("");
  const supervisoresDisponibles = React.useMemo(() => {
    return (supervisores || []).filter(
      (s) => !s.tieneEquipo || s.id === equipo?.supervisor?.id,
    );
  }, [supervisores, equipo]);

  React.useEffect(() => {
    if (!isOpen) return;
    const supId = equipo?.supervisor?.id ?? "";
    const supExists = supervisoresDisponibles.some((s) => s.id === supId);
    const resolvedSupId = supExists ? supId : (supervisoresDisponibles[0]?.id ?? "");

    setForm({
      nombre: equipo?.nombre ?? "",
      estado: (equipo?.estado as EstadoEquipo) ?? "Activo",
      supervisorId: resolvedSupId,
      objetivo: equipo?.objetivo ?? "",
      descripcion: equipo?.descripcion ?? "",
      turno: equipo?.turno ?? "",
      ubicacion: equipo?.ubicacion ?? "",
      miembroIds: equipo?.miembros?.map((m) => m.id) ?? [],
    });
    setAddSearch("");
  }, [isOpen, equipo, supervisores]);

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

  const handleAddEmployee = (emp: MiembroEquipoDetalle) => {
    if (emp.equipoActual) {
      const confirmado = window.confirm(
        `${emp.nombre} pertenece actualmente al equipo "${emp.equipoActual}". ¿Deseas moverlo a este equipo?`,
      );
      if (!confirmado) return;
    }
    toggleMember(emp.id);
  };

  const handleToggleCreate = (emp: MiembroEquipoDetalle) => {
    if (form.miembroIds.includes(emp.id)) {
      toggleMember(emp.id);
      return;
    }
    handleAddEmployee(emp);
  };

  const currentMembers = React.useMemo(() => {
    return (empleados || []).filter((emp) => form.miembroIds.includes(emp.id));
  }, [empleados, form.miembroIds]);

  const availableToAdd = React.useMemo(() => {
    const query = addSearch.trim().toLowerCase();
    return (empleados || [])
      .filter((emp) => !form.miembroIds.includes(emp.id))
      .filter((emp) => {
        if (!query) return true;
        return [
          emp.nombre,
          emp.tipoEmpleado ?? emp.puesto,
          emp.equipoActual ?? "",
        ]
          .join(" ")
          .toLowerCase()
          .includes(query);
      })
      .sort((a, b) => {
        const aHasTeam = Boolean(a.equipoActual);
        const bHasTeam = Boolean(b.equipoActual);
        if (aHasTeam !== bHasTeam) return aHasTeam ? 1 : -1;
        return a.nombre.localeCompare(b.nombre);
      });
  }, [empleados, form.miembroIds, addSearch]);

  const selectedSupervisor = React.useMemo(() => {
    return supervisoresDisponibles.find((s) => s.id === form.supervisorId) ?? null;
  }, [supervisores, form.supervisorId]);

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
      <DialogContent className="flex max-h-[90vh] w-[min(1080px,calc(100vw-2rem))]! max-w-[min(1080px,calc(100vw-2rem))]! flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white p-0 shadow-2xl sm:max-w-[min(1080px,calc(100vw-2rem))]! dark:border-slate-700 dark:bg-slate-900">
        <DialogHeader className="shrink-0 border-b border-slate-100 bg-slate-50 px-6 py-4 text-left dark:border-slate-700 dark:bg-slate-900">
          <DialogTitle className="flex items-center gap-2 text-xl font-black uppercase text-[#004a99] dark:text-[#5C9DFF]">
            <PlusCircle size={20} />
            {isEditing ? "Editar Equipo" : "Nuevo Equipo"}
          </DialogTitle>
          <DialogDescription className="text-sm text-slate-500 dark:text-slate-400">
            {isEditing
              ? "Modifica los datos del equipo y gestiona sus integrantes."
              : "Define supervisor, objetivo operativo y datos principales del equipo."}
          </DialogDescription>
        </DialogHeader>

        <div className="grid min-h-0 flex-1 gap-5 overflow-y-auto p-6 lg:grid-cols-[1fr_420px]">
          <div className="flex min-w-0 flex-col gap-5">
            <div className="grid gap-4 md:grid-cols-2">
            <Field label="Nombre">
              <Input
                value={form.nombre}
                onChange={(e) => update("nombre", e.target.value)}
                placeholder="Ej: Ventas Lima Norte"
                className="text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </Field>
            <Field label="Supervisor">
              <div className="flex items-center gap-2.5">
                <Avatar className="h-10 w-10 shrink-0 border border-slate-200 dark:border-slate-700">
                  <AvatarImage
                    src={getAvatarUrl(selectedSupervisor?.avatar) ?? undefined}
                    alt={selectedSupervisor?.nombre || "Supervisor"}
                  />
                  <AvatarFallback className="bg-[#004a99] text-xs font-black text-white">
                    {selectedSupervisor ? getInitials(selectedSupervisor.nombre) : "SS"}
                  </AvatarFallback>
                </Avatar>
                <Select
                  value={form.supervisorId}
                  onValueChange={(v) => update("supervisorId", v)}
                  disabled={supervisoresDisponibles.length === 0}
                >
                  <SelectTrigger className="flex-1 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white">
                    <SelectValue
                      placeholder={
                        supervisoresDisponibles.length === 0
                          ? (supervisores || []).length === 0
                            ? "No hay supervisores activos"
                            : "Todos los supervisores en uso"
                          : "Seleccionar supervisor"
                      }
                    />
                  </SelectTrigger>
                  <SelectContent className="dark:border-slate-700 dark:bg-slate-900">
                    {supervisoresDisponibles.length === 0 ? (
                      <div className="px-3 py-2 text-xs font-bold text-slate-500 dark:text-slate-400">
                        {(supervisores || []).length === 0
                          ? "No hay supervisores activos"
                          : "Todos los supervisores están en uso"}
                      </div>
                    ) : (
                      supervisoresDisponibles.map((s) => (
                        <SelectItem
                          key={s.id}
                          value={s.id}
                          className="text-sm dark:text-white dark:focus:bg-slate-800"
                        >
                          {s.nombre}
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
              </div>
              {supervisoresDisponibles.length === 0 && (
                <p className="mt-1 text-[10px] font-bold text-amber-600 dark:text-amber-400">
                  Crea un supervisor nuevo o libera un equipo para continuar.
                </p>
              )}
            </Field>
            {!isEditing && (
              <Field label="Estado">
                <Select
                  value={form.estado}
                  onValueChange={(v) => update("estado", v as EstadoEquipo)}
                >
                  <SelectTrigger className="text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="dark:border-slate-700 dark:bg-slate-900">
                    {estados.map((e) => (
                      <SelectItem
                        key={e}
                        value={e}
                        className="text-sm dark:text-white dark:focus:bg-slate-800"
                      >
                        {e}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
            )}
            <Field label="Objetivo" className="md:col-span-2">
              <Textarea
                className="min-h-24 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                value={form.objetivo}
                onChange={(e) => update("objetivo", e.target.value)}
                placeholder="Objetivo operativo del equipo..."
              />
            </Field>
            </div>
            {isEditing && (
              <section className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/60">
                <div className="mb-3 flex items-center justify-between gap-3">
                  <div>
                    <p className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-[#004a99] dark:text-[#5C9DFF]">
                      <UsersRound size={13} /> Integrantes
                    </p>
                    <p className="mt-1 text-sm font-semibold text-slate-500 dark:text-slate-400">
                      Miembros actuales del equipo.
                    </p>
                  </div>
                  <span className="rounded-full bg-[#004a99]/10 px-3 py-1 text-xs font-black text-[#004a99] dark:bg-[#5C9DFF]/20 dark:text-[#5C9DFF]">
                    {form.miembroIds.length}
                  </span>
                </div>
                <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
                  <table className="w-full text-sm">
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {currentMembers.length === 0 ? (
                        <tr>
                          <td className="p-4 text-center text-sm font-bold text-slate-500 dark:text-slate-400">
                            No hay miembros asignados.
                          </td>
                        </tr>
                      ) : (
                        currentMembers.map((emp) => (
                          <tr key={emp.id}>
                            <td className="w-full px-3 py-2.5">
                              <div className="flex items-center gap-2.5">
                                <Avatar className="h-9 w-9 shrink-0 border border-slate-200 dark:border-slate-700">
                                  <AvatarImage
                                    src={getAvatarUrl(emp.avatar) ?? undefined}
                                    alt={emp.nombre}
                                  />
                                  <AvatarFallback className="bg-[#004a99] text-xs font-black text-white">
                                    {getInitials(emp.nombre)}
                                  </AvatarFallback>
                                </Avatar>
                                <span className="min-w-0">
                                  <span className="block truncate text-sm font-black text-slate-900 dark:text-white">
                                    {emp.nombre}
                                  </span>
                                  <EtiquetaVendedorVodafone id={emp.id} />
                                  <span className="block truncate text-xs font-bold text-slate-400 dark:text-slate-500">
                                    {emp.tipoEmpleado || emp.puesto}
                                  </span>
                                </span>
                              </div>
                            </td>
                            <td className="px-2 py-2.5 text-right">
                              <button
                                type="button"
                                onClick={() => removeMember(emp.id)}
                                className="flex h-8 w-8 items-center justify-center rounded-xl text-slate-400 hover:bg-red-500 hover:text-white transition-colors dark:hover:bg-red-500"
                                title="Quitar del equipo"
                              >
                                <UserMinus size={15} />
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            )}
          </div>

          {isEditing && (
            <section className="flex min-h-0 flex-col rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/60">
              <div className="mb-3">
                <p className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-[#004a99] dark:text-[#5C9DFF]">
                  <UserPlus size={13} /> Agregar miembros
                </p>
                <p className="mt-1 text-sm font-semibold text-slate-500 dark:text-slate-400">
                  Empleados disponibles para sumar al equipo.
                </p>
              </div>
              <div className="relative mb-3">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <Input
                  value={addSearch}
                  onChange={(e) => setAddSearch(e.target.value)}
                  placeholder="Buscar empleado..."
                  className="h-10 pl-9 text-sm font-semibold dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
              </div>
                    <div className="max-h-[420px] space-y-2 overflow-y-auto pr-1">
                      {availableToAdd.length === 0 ? (
                        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-3 text-center text-sm font-bold text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400">
                          No hay empleados disponibles.
                        </div>
                      ) : (
                        availableToAdd.map((emp) => (
                          <button
                            key={emp.id}
                            type="button"
                            onClick={() => handleAddEmployee(emp)}
                            className="flex w-full items-center gap-3 rounded-xl border border-slate-200 bg-white p-3 text-left transition-colors hover:border-[#004a99]/20 dark:border-slate-800 dark:bg-slate-900"
                          >
                            <Avatar className="h-10 w-10 shrink-0 border border-slate-200 dark:border-slate-700">
                              <AvatarImage
                                src={getAvatarUrl(emp.avatar) ?? undefined}
                                alt={emp.nombre}
                              />
                              <AvatarFallback className="bg-slate-200 text-xs font-black text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                                {getInitials(emp.nombre)}
                              </AvatarFallback>
                            </Avatar>
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-sm font-black text-slate-900 dark:text-white">
                                {emp.nombre}
                              </span>
                              <EtiquetaVendedorVodafone id={emp.id} />
                              <span className="mt-1 flex flex-wrap items-center gap-1.5">
                                {emp.equipoActual ? (
                                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-black uppercase text-amber-700 dark:bg-amber-900/30 dark:text-amber-400">
                                    <ArrowRightLeft size={10} />
                                    {emp.equipoActual}
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-black uppercase text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400">
                                    Disponible
                                  </span>
                                )}
                                <span className="text-xs font-bold text-slate-400 dark:text-slate-500">
                                  {emp.tipoEmpleado || emp.puesto}
                                </span>
                              </span>
                            </span>
                          </button>
                        ))
                      )}
                    </div>
            </section>
          )}
          {!isEditing && (
          <section className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-3 flex items-center justify-between gap-3">
              <div>
                <p className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-[#004a99] dark:text-[#5C9DFF]">
                  <UsersRound size={13} /> Integrantes
                </p>
                <p className="mt-1 text-sm font-semibold text-slate-500 dark:text-slate-400">
                  {isEditing
                    ? "Miembros actuales del equipo."
                    : "Selecciona los miembros del equipo."}
                </p>
                {!isEditing && form.miembroIds.length === 0 && (
                  <p className="mt-1 text-[10px] font-bold text-amber-600 dark:text-amber-400">
                    Debes seleccionar al menos 1 empleado para crear el equipo.
                  </p>
                )}
              </div>
              <span className="rounded-full bg-[#004a99]/10 px-3 py-1 text-xs font-black text-[#004a99] dark:bg-[#5C9DFF]/20 dark:text-[#5C9DFF]">
                {form.miembroIds.length}
              </span>
            </div>

              <>
                <div className="relative mb-3">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <Input
                    value={addSearch}
                    onChange={(e) => setAddSearch(e.target.value)}
                    placeholder="Buscar empleado..."
                    className="pl-9 text-sm font-semibold h-10 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                </div>
                <div className="max-h-96 space-y-2 overflow-y-auto pr-1">
                  {allEmployeesForCreate
                    .filter((emp) => {
                      const query = addSearch.trim().toLowerCase();
                      if (!query) return true;
                      return [
                        emp.nombre,
                        emp.tipoEmpleado ?? emp.puesto,
                        emp.equipoActual ?? "",
                      ]
                        .join(" ")
                        .toLowerCase()
                        .includes(query);
                    })
                    .map((emp) => {
                      const checked = form.miembroIds.includes(emp.id);
                      return (
                        <button
                          key={emp.id}
                          type="button"
                          onClick={() => handleToggleCreate(emp)}
                          className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left transition-colors ${checked
                            ? "border-[#004a99]/30 bg-[#004a99]/10 dark:border-[#5C9DFF]/30 dark:bg-[#5C9DFF]/10"
                            : emp.equipoActual
                              ? "border-amber-200 bg-amber-50/50 hover:border-[#004a99]/20 dark:border-amber-800/30 dark:bg-amber-950/20"
                              : "border-slate-200 bg-white hover:border-[#004a99]/20 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-[#5C9DFF]/30"
                            }`}
                        >
                          <Avatar className="h-10 w-10 shrink-0 border border-slate-200 dark:border-slate-700">
                            <AvatarImage
                              src={getAvatarUrl(emp.avatar) ?? undefined}
                              alt={emp.nombre}
                            />
                            <AvatarFallback
                              className={`text-xs font-black ${checked
                                ? "bg-[#004a99] text-white"
                                : "bg-slate-200 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
                                }`}
                            >
                              {getInitials(emp.nombre)}
                            </AvatarFallback>
                          </Avatar>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-black text-slate-900 dark:text-white">
                              {emp.nombre}
                            </span>
                            <EtiquetaVendedorVodafone id={emp.id} />
                            <span className="mt-1 flex flex-wrap items-center gap-1.5">
                              {emp.equipoActual ? (
                                <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-black uppercase text-amber-700 dark:bg-amber-900/30 dark:text-amber-400">
                                  <ArrowRightLeft size={10} />
                                  {emp.equipoActual}
                                </span>
                              ) : (
                                <span className="inline-flex items-center rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-black uppercase text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400">
                                  Disponible
                                </span>
                              )}
                              <span className="text-xs font-bold text-slate-400 dark:text-slate-500">
                                {emp.tipoEmpleado || emp.puesto}
                              </span>
                            </span>
                          </span>
                        </button>
                      );
                    })}
                  {allEmployeesForCreate.length === 0 && (
                    <div className="rounded-xl border border-dashed border-slate-300 bg-white p-4 text-center text-sm font-bold text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400">
                      No se encontraron empleados.
                    </div>
                  )}
                </div>
              </>
          </section>
          )}
        </div>

        <div className="flex shrink-0 justify-end gap-2 border-t border-slate-100 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-900/50">
          <Button
            variant="outline"
            onClick={onClose}
            className="h-11 rounded-xl px-5 font-bold text-sm dark:border-slate-700 dark:text-white"
          >
            Cancelar
          </Button>
          <Button
            className="h-11 rounded-xl bg-[#004a99] px-6 font-black uppercase text-white hover:bg-[#0061bd] text-sm"
            onClick={() => onSave(form)}
            disabled={
              !form.nombre.trim() ||
              !form.supervisorId ||
              (!isEditing && form.miembroIds.length === 0)
            }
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
      <Label className="mb-2 text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-500">
        {label}
      </Label>
      {children}
    </div>
  );
}
