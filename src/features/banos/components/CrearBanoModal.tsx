"use client";
import React, { useRef, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Loader2, Plus, X } from "lucide-react";

const IMAGEN_DEFAULT = "/images/bano-1.jpg";

interface CrearBanoModalProps {
  onCrear: (data: FormData) => Promise<void>; // 👈 ahora FormData
}

export function CrearBanoModal({ onCrear }: CrearBanoModalProps) {
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [nombre, setNombre] = useState("");
  const [piso, setPiso] = useState("0");
  const [archivo, setArchivo] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const resetForm = () => {
    setNombre("");
    setPiso("0");
    setArchivo(null);
    setPreview(null);
    if (fileRef.current) fileRef.current.value = "";
  };

  const handleFile = (file: File | null) => {
    setArchivo(file);
    setPreview(file ? URL.createObjectURL(file) : null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombre.trim()) return;
    setIsLoading(true);
    try {
      const formData = new FormData();
      formData.append("nombre", nombre.trim());
      formData.append("piso", piso);
      if (archivo) formData.append("imagen", archivo);
      // 👇 sin archivo → el backend usará /images/bano-default.jpg
      await onCrear(formData);
      setOpen(false);
      resetForm();
    } catch (error) {
      console.error("Error creando baño:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        setOpen(v);
        if (!v) resetForm();
      }}
    >
      <DialogTrigger asChild>
        <Button className="gap-2 rounded-md bg-[#004a99] font-black uppercase text-white hover:bg-[#0061bd]">
          <Plus size={16} />
          Crear Nuevo Baño
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Crear Nuevo Baño</DialogTitle>
          <DialogDescription>Ingresa los detalles del nuevo baño</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="nombre">Nombre del Baño</Label>
            <Input
              id="nombre"
              placeholder="Ej: Baño Planta 1 - Varones"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              required
              disabled={isLoading}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="piso">Piso</Label>
            <Select value={piso} onValueChange={setPiso} disabled={isLoading}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="0">Planta Baja</SelectItem>
                <SelectItem value="1">Piso 1</SelectItem>
                <SelectItem value="2">Piso 2</SelectItem>
                <SelectItem value="3">Piso 3</SelectItem>
              </SelectContent>
            </Select>
          </div>


          <div className="space-y-2">
            <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">
              Imagen (opcional)
            </Label>
            <div className="flex items-center gap-3">
              <div className="relative h-20 w-28 shrink-0 overflow-hidden rounded-md border border-slate-200 bg-slate-100 dark:border-slate-700 dark:bg-slate-800">
                <img
                  src={preview ?? IMAGEN_DEFAULT}
                  alt="Vista previa del baño"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="min-w-0 flex-1 space-y-2">
                <Input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleFile(e.target.files?.[0] ?? null)}
                  disabled={isLoading}
                  className="cursor-pointer file:mr-3 file:cursor-pointer file:rounded-md file:border-0 file:bg-[#004a99] file:px-3 file:py-1 file:text-[10px] file:font-black file:uppercase file:text-white hover:file:bg-[#0061bd]"
                />
                {archivo ? (
                  <button
                    type="button"
                    onClick={() => handleFile(null)}
                    className="flex items-center gap-1 text-[10px] font-bold text-red-500 hover:underline"
                  >
                    <X size={11} /> Quitar imagen (usar la default)
                  </button>
                ) : (
                  <p className="text-[10px] font-semibold text-slate-400">
                    Si no subes una, se usará la imagen por defecto.
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="flex gap-2 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              className="flex-1"
              disabled={isLoading}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              className="flex-1 bg-green-600 hover:bg-green-700"
              disabled={isLoading || !nombre.trim()}
            >
              {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Crear"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}