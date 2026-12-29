"use client";

import { EtiquetaVendedorVodafone } from "@/components/shared/EtiquetaVendedorVodafone";
import * as React from "react";
import { ClipboardPlus, Edit3, X, Check, UserRound, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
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
  CategoriaTarea,
  PrioridadTarea,
  Tarea,
  TareaPersona,
} from "@/types/tarea.types";

const categorias: CategoriaTarea[] = [
  "Operaciones",
  "RRHH",
  "Calidad",
  "Administración",
  "Soporte",
  "Comercial",
];

const prioridades: PrioridadTarea[] = ["Baja", "Media", "Alta", "Crítica"];

export interface NuevoCrearTareaInput {
  titulo: string;
  descripcion: string;
  categoria: CategoriaTarea;
  prioridad: PrioridadTarea;
  fechaVencimiento: string;
  entregableEsperado: string;
  asignadosIds: string[];
}

interface Props {
  isOpen: boolean;
  onClose: () => void;
  personas: TareaPersona[];
  asignadoFijo?: TareaPersona | null;
  editingTask?: Tarea | null;
  onCreate: (input: NuevoCrearTareaInput) => void;
  onEdit?: (tareaId: string, input: NuevoCrearTareaInput) => void;
}

function getFechaManianaPeru(): string {
  const hoy = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Lima",
  }).format(new Date());
  const [anio, mes, dia] = hoy.split("-").map(Number);
  return new Date(Date.UTC(anio, mes - 1, dia + 1)).toISOString().slice(0, 10);
}

export function TareaCreateModal({
  isOpen,
  onClose,
  personas,
  asignadoFijo,
  editingTask,
  onCreate,
  onEdit,
}: Props) {
  const asignables = personas;
  const fallbackAsignables = asignables.length > 0 ? asignables : personas;
  const isEditMode = Boolean(editingTask);

  const getInitialForm = (): NuevoCrearTareaInput => ({
    titulo: "",
    descripcion: "",
    categoria: "Operaciones",
    prioridad: "Media",
    fechaVencimiento: getFechaManianaPeru(),
    entregableEsperado: "",
    asignadosIds: [],
  });

  const [form, setForm] = React.useState<NuevoCrearTareaInput>(getInitialForm);
  const [searchAsignado, setSearchAsignado] = React.useState("");

  const filteredAsignables = React.useMemo(() => {
    if (!searchAsignado.trim()) return fallbackAsignables;
    const term = searchAsignado.toLowerCase();
    return fallbackAsignables.filter((p) => p.nombre.toLowerCase().includes(term));
  }, [fallbackAsignables, searchAsignado]);

  React.useEffect(() => {
    if (isOpen) {
      if (editingTask) {
        let fechaFormateada = "";
        if (
          editingTask.fechaVencimiento &&
          editingTask.fechaVencimiento !== "Sin vencimiento"
        ) {
          const match = editingTask.fechaVencimiento.match(
            /(\d{2})\/(\d{2})\/(\d{4})/,
          );
          if (match) {
            const [, dia, mes, anio] = match;
            fechaFormateada = `${anio}-${mes}-${dia}`;
          }
        }
        setForm({
          titulo: editingTask.titulo,
          descripcion: editingTask.descripcion || "",
          categoria: (editingTask.categoria as CategoriaTarea) || "Operaciones",
          prioridad: (editingTask.prioridad as PrioridadTarea) || "Media",
          fechaVencimiento: fechaFormateada || getFechaManianaPeru(),
          entregableEsperado: editingTask.entregableEsperado || "",
          asignadosIds: [String(editingTask.idEmpleado)],
        });
      } else {
        setForm(getInitialForm());
      }
    } else {
      setForm(getInitialForm());
    }
  }, [isOpen, editingTask]);

  const asignadosEfectivos = asignadoFijo
    ? [String(asignadoFijo.id)]
    : isEditMode
      ? [String(editingTask?.idEmpleado)]
      : form.asignadosIds;

  const update = <K extends keyof NuevoCrearTareaInput>(
    key: K,
    value: NuevoCrearTareaInput[K],
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const toggleAsignado = (id: string) => {
    const objetivo = String(id);
    setForm((prev) => ({
      ...prev,
      asignadosIds: prev.asignadosIds.includes(objetivo)
        ? prev.asignadosIds.filter((x) => String(x) !== objetivo)
        : [...prev.asignadosIds, objetivo],
    }));
  };

  const handleSubmit = () => {
    if (isEditMode && onEdit && editingTask) {
      onEdit(String(editingTask.id), { ...form, asignadosIds: asignadosEfectivos });
    } else {
      onCreate({ ...form, asignadosIds: asignadosEfectivos });
    }
    setForm(getInitialForm());
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 !w-[min(600px,calc(100vw-2rem))] !max-w-[min(600px,calc(100vw-2rem))] overflow-hidden rounded-md p-0 sm:!max-w-[min(600px,calc(100vw-2rem))]">
        <DialogHeader className="border-b border-slate-200 bg-slate-50 px-6 py-4 text-left dark:border-slate-800 dark:bg-slate-950/60">
          <DialogTitle className="flex items-center gap-2 text-lg font-black uppercase text-[#004a99] dark:text-white">
            {isEditMode ? <Edit3 size={20} /> : <ClipboardPlus size={20} />}
            {isEditMode ? "Editar tarea" : "Nueva tarea"}
          </DialogTitle>
          <DialogDescription>
            {isEditMode
              ? "Actualiza los datos de esta tarea."
              : asignadoFijo
                ? `Esta tarea se asignará directamente a ${asignadoFijo.nombre}.`
                : "Asigna una nueva actividad a uno o varios miembros de tu equipo."}
          </DialogDescription>
        </DialogHeader>

        <div className="grid max-h-[70vh] gap-5 overflow-y-auto p-6 md:grid-cols-2">
          <Field label="Título" className="md:col-span-2">
            <Input
              value={form.titulo}
              onChange={(e) => update("titulo", e.target.value)}
              placeholder="Ej. Revisar reporte operativo"
            />
          </Field>

          <Field label="Asignado a" className="md:col-span-2">
            {asignadoFijo || isEditMode ? (
              <div className="flex items-center gap-2 rounded-md border border-[#004a99]/20 bg-[#004a99]/5 p-3 dark:border-blue-400/20 dark:bg-blue-400/10">
                <UserRound size={15} className="shrink-0 text-[#004a99]" />
                <span className="truncate text-xs font-black uppercase text-slate-800 dark:text-slate-100">
                  {asignadoFijo?.nombre ||
                    editingTask?.asignadoA?.nombre ||
                    "Sin asignar"}
                </span>
                <Badge className="ml-auto shrink-0 bg-[#004a99] text-white">
                  {isEditMode ? "No se puede cambiar" : "Bandeja activa"}
                </Badge>
              </div>
            ) : (
              <div className="space-y-3">
                <Select onValueChange={toggleAsignado} value="">
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Selecciona uno o más miembros..." />
                  </SelectTrigger>
                  <SelectContent
                    position="popper"
                    side="bottom"
                    align="start"
                    sideOffset={6}
                    className="max-h-64 w-[var(--radix-select-trigger-width)] p-1 overflow-y-auto"
                  >
                    <div className="p-1.5 sticky top-0 bg-white dark:bg-slate-900 z-10 border-b border-slate-100 dark:border-slate-800">
                      <div className="relative">
                        <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                          type="text"
                          placeholder="Buscar empleado por nombre..."
                          value={searchAsignado}
                          onChange={(e) => setSearchAsignado(e.target.value)}
                          onClick={(e) => e.stopPropagation()}
                          onKeyDown={(e) => e.stopPropagation()}
                          className="w-full h-8 pl-8 pr-2 text-xs rounded-md border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-[#004a99]"
                        />
                      </div>
                    </div>
                    {filteredAsignables.length === 0 ? (
                      <div className="p-3 text-center text-xs text-slate-400 font-medium">
                        No se encontraron empleados
                      </div>
                    ) : (
                      filteredAsignables.map((persona) => {
                        const personaId = String(persona.id);
                        const isSelected = form.asignadosIds.includes(personaId);
                        return (
                          <SelectItem
                            key={personaId}
                            value={personaId}
                            className="cursor-pointer"
                          >
                            <div className="flex w-full items-center justify-between gap-2">
                              <span className="truncate">{persona.nombre}</span> <EtiquetaVendedorVodafone id={persona.id} className="mr-auto" />
                              {isSelected && (
                                <Check size={14} className="shrink-0 text-[#004a99]" />
                              )}
                            </div>
                          </SelectItem>
                        );
                      })
                    )}
                  </SelectContent>
                </Select>

                {form.asignadosIds.length > 0 && (
                  <div className="flex flex-wrap gap-2 rounded-md border border-slate-100 bg-slate-50 p-2 dark:border-slate-800 dark:bg-slate-950/50">
                    {form.asignadosIds.map((id) => {
                      const persona = fallbackAsignables.find(
                        (p) => String(p.id) === id,
                      );
                      if (!persona) return null;
                      return (
                        <Badge
                          key={id}
                          className="flex items-center gap-1 bg-[#004a99] text-white hover:bg-[#0061bd]"
                        >
                          {persona.nombre}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              toggleAsignado(id);
                            }}
                            className="cursor-pointer rounded-full bg-white/20 p-1 transition-colors hover:bg-white/30"
                            title={`Quitar a ${persona.nombre}`}
                          >
                            <X size={12} className="pointer-events-none" />
                          </button>
                        </Badge>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </Field>

          <Field label="Categoría">
            <Select
              value={form.categoria}
              onValueChange={(v) => update("categoria", v as CategoriaTarea)}
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent position="popper">
                {categorias.map((c) => (
                  <SelectItem key={c} value={c}>
                    {c}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>

          <Field label="Prioridad">
            <Select
              value={form.prioridad}
              onValueChange={(v) => update("prioridad", v as PrioridadTarea)}
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent position="popper">
                {prioridades.map((p) => (
                  <SelectItem key={p} value={p}>
                    {p}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>

          <Field label="Fecha de vencimiento" className="md:col-span-2">
            <Input
              type="date"
              value={form.fechaVencimiento}
              onChange={(e) => update("fechaVencimiento", e.target.value)}
            />
          </Field>

          <Field label="Descripción" className="md:col-span-2">
            <Textarea
              value={form.descripcion}
              onChange={(e) => update("descripcion", e.target.value)}
              className="min-h-24"
              placeholder="Detalla lo que el equipo debe realizar..."
            />
          </Field>

          <Field label="Entregable esperado" className="md:col-span-2">
            <Textarea
              value={form.entregableEsperado}
              onChange={(e) => update("entregableEsperado", e.target.value)}
              className="min-h-16"
              placeholder="Ej. Reporte en PDF, hoja de cálculo, captura del sistema..."
            />
          </Field>
        </div>

        <div className="flex justify-end gap-2 border-t border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/60">
          <Button variant="outline" className="rounded-md font-bold" onClick={onClose}>
            Cancelar
          </Button>
          <Button
            className="rounded-md bg-[#004a99] font-black uppercase text-white hover:bg-[#0061bd]"
            onClick={handleSubmit}
            disabled={
              !form.titulo || !form.descripcion || asignadosEfectivos.length === 0
            }
          >
            {isEditMode ? "Guardar cambios" : "Crear tarea"}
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