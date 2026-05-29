"use client";

import * as React from "react";
import { ClipboardPlus } from "lucide-react";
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
  CrearTareaInput,
  PrioridadTarea,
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

interface Props {
  isOpen: boolean;
  onClose: () => void;
  personas: TareaPersona[];
  onCreate: (input: CrearTareaInput) => void;
}

export function TareaCreateModal({ isOpen, onClose, personas, onCreate }: Props) {
  const asignables = personas.filter((persona) => persona.rol !== "admin" && persona.rol !== "supervisor");
  const supervisores = personas.filter((persona) => persona.rol === "supervisor");
  const fallbackAsignables = asignables.length > 0 ? asignables : supervisores;
  const [form, setForm] = React.useState<CrearTareaInput>({
    titulo: "",
    descripcion: "",
    categoria: "Operaciones",
    prioridad: "Media",
    asignadoAId: fallbackAsignables[0]?.id ?? "",
    supervisorId: supervisores[0]?.id ?? "",
    fechaVencimiento: "2026-06-05",
    entregableEsperado: "",
    etiquetas: ["operativo"],
  });

  const update = <K extends keyof CrearTareaInput>(key: K, value: CrearTareaInput[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="!w-[min(760px,calc(100vw-2rem))] !max-w-[min(760px,calc(100vw-2rem))] overflow-hidden rounded-md p-0 sm:!max-w-[min(760px,calc(100vw-2rem))]">
        <DialogHeader className="border-b border-slate-200 bg-slate-50 px-6 py-4 text-left dark:border-slate-800 dark:bg-slate-900">
          <DialogTitle className="flex items-center gap-2 text-lg font-black uppercase text-[#004a99]">
            <ClipboardPlus size={20} />
            Nueva tarea
          </DialogTitle>
          <DialogDescription>
            Crea una tarea, define responsable, supervisor, prioridad y entregable esperado.
          </DialogDescription>
        </DialogHeader>

        <div className="grid max-h-[70vh] gap-4 overflow-y-auto p-6 md:grid-cols-2">
          <Field label="Título" className="md:col-span-2">
            <Input value={form.titulo} onChange={(event) => update("titulo", event.target.value)} placeholder="Ej. Revisar reporte operativo" />
          </Field>

          <Field label="Responsable">
            <Select value={form.asignadoAId} onValueChange={(value) => update("asignadoAId", value)}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {fallbackAsignables.map((persona) => (
                  <SelectItem key={persona.id} value={persona.id}>
                    {persona.nombre} · {persona.rol}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>

          <Field label="Supervisor">
            <Select value={form.supervisorId} onValueChange={(value) => update("supervisorId", value)}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {supervisores.map((persona) => (
                  <SelectItem key={persona.id} value={persona.id}>
                    {persona.nombre}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>

          <Field label="Categoría">
            <Select value={form.categoria} onValueChange={(value) => update("categoria", value as CategoriaTarea)}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {categorias.map((categoria) => (
                  <SelectItem key={categoria} value={categoria}>
                    {categoria}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>

          <Field label="Prioridad">
            <Select value={form.prioridad} onValueChange={(value) => update("prioridad", value as PrioridadTarea)}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {prioridades.map((prioridad) => (
                  <SelectItem key={prioridad} value={prioridad}>
                    {prioridad}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>

          <Field label="Fecha de vencimiento">
            <Input type="date" value={form.fechaVencimiento} onChange={(event) => update("fechaVencimiento", event.target.value)} />
          </Field>

          <Field label="Etiquetas">
            <Input value={form.etiquetas.join(", ")} onChange={(event) => update("etiquetas", event.target.value.split(",").map((tag) => tag.trim()).filter(Boolean))} />
          </Field>

          <Field label="Descripción" className="md:col-span-2">
            <Textarea value={form.descripcion} onChange={(event) => update("descripcion", event.target.value)} className="min-h-24" />
          </Field>

          <Field label="Entregable esperado" className="md:col-span-2">
            <Textarea value={form.entregableEsperado} onChange={(event) => update("entregableEsperado", event.target.value)} className="min-h-20" />
          </Field>
        </div>

        <div className="flex justify-end gap-2 border-t border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900">
          <Button variant="outline" className="rounded-md font-bold" onClick={onClose}>
            Cancelar
          </Button>
          <Button
            className="rounded-md bg-[#004a99] font-black uppercase text-white hover:bg-[#0061bd]"
            onClick={() => onCreate(form)}
            disabled={!form.titulo || !form.descripcion || !form.entregableEsperado}
          >
            Crear tarea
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
