"use client";
import React, { useState, useRef } from "react";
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
import { Label } from "@/components/ui/label";
import { Plus, Loader2, Upload, X } from "lucide-react";
import { usePlantas, formatPiso } from "../hooks/usePlantas";
import type { CreateBanoDto } from "@/types/bano.types";

interface CrearBanoModalProps {
  onCrear: (data: CreateBanoDto, imagen?: File) => Promise<void>;
}

export function CrearBanoModal({ onCrear }: CrearBanoModalProps) {
  const opcionesPiso = usePlantas();
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    nombre: "",
    piso: "",
  });
  const [imagenFile, setImagenFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImagenFile(file);
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
    }
  };

  const removeImage = () => {
    setImagenFile(null);
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.nombre.trim()) return;
    setIsLoading(true);
    try {
      await onCrear(
        {
          nombre: formData.nombre,
          piso: formData.piso || opcionesPiso[0] || "",
        },
        imagenFile || undefined,
      );
      setOpen(false);
      setFormData({ nombre: "", piso: "" });
      removeImage();
    } catch (error) {
      console.error("Error creando baño:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenChange = (newOpen: boolean) => {
    setOpen(newOpen);
    if (!newOpen) {
      setFormData({ nombre: "", piso: "" });
      removeImage();
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button className="flex h-10 items-center gap-2 rounded-full bg-[#004a99] px-4 text-[10px] font-black uppercase text-white shadow-sm hover:bg-[#0061bd]">
          <Plus size={18} />
          Crear Nuevo Baño
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 shadow-2xl dark:border-slate-700 dark:bg-slate-900 dark:text-white">
        <DialogHeader>
          <DialogTitle className="text-lg font-black text-[#004a99] dark:text-[#5C9DFF]">
            Crear Nuevo Baño
          </DialogTitle>
          <DialogDescription className="text-slate-500 dark:text-slate-400">
            Ingresa los detalles del nuevo baño
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label
              htmlFor="nombre"
              className="text-[10px] font-black uppercase text-slate-500 dark:text-slate-300"
            >
              Nombre del Baño
            </Label>
            <Input
              id="nombre"
              placeholder="Ej: Baño Planta 1 - Varones"
              value={formData.nombre}
              onChange={(e) =>
                setFormData({ ...formData, nombre: e.target.value })
              }
              required
              disabled={isLoading}
              className="h-10 rounded-xl border-slate-200 bg-white text-sm font-bold text-slate-900 shadow-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0061bd] dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
          </div>
          <div className="space-y-1.5">
            <Label
              htmlFor="piso"
              className="text-[10px] font-black uppercase text-slate-500 dark:text-slate-300"
            >
              Piso
            </Label>
            <select
              id="piso"
              value={formData.piso || opcionesPiso[0] || ""}
              onChange={(e) =>
                setFormData({ ...formData, piso: e.target.value })
              }
              disabled={isLoading}
              className="flex h-10 w-full items-center justify-between rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-900 shadow-sm focus:outline-none focus:ring-2 focus:ring-[#0061bd] dark:border-slate-700 dark:bg-slate-900 dark:text-white cursor-pointer"
            >
              {opcionesPiso.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-[10px] font-black uppercase text-slate-500 dark:text-slate-300">
              Imagen del Baño
            </Label>
            <div className="flex items-center gap-3">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
                id="imagen-upload"
                disabled={isLoading}
              />
              <Button
                type="button"
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
                className="flex-1 gap-2 rounded-full border-slate-200 text-slate-700 dark:border-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                disabled={isLoading}
              >
                <Upload size={16} />
                {imagenFile ? imagenFile.name : "Seleccionar imagen"}
              </Button>
              {imagenFile && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={removeImage}
                  disabled={isLoading}
                  className="rounded-full text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <X size={16} />
                </Button>
              )}
            </div>
            {previewUrl && (
              <div className="relative h-32 w-full rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700">
                <img
                  src={previewUrl}
                  alt="Preview"
                  className="h-full w-full object-cover"
                />
              </div>
            )}
          </div>
          <div className="flex gap-2 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => handleOpenChange(false)}
              className="h-9 flex-1 rounded-full text-[10px] font-black uppercase text-slate-500 border-slate-200 hover:bg-slate-100 dark:border-slate-700 dark:text-white dark:hover:bg-slate-800"
              disabled={isLoading}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              className="h-9 flex-1 rounded-full bg-[#004a99] text-[10px] font-black uppercase text-white hover:bg-[#0061bd]"
              disabled={isLoading || !formData.nombre.trim()}
            >
              {isLoading ? (
                <>
                  <Loader2 className="animate-spin h-4 w-4 mr-2" />
                  Creando...
                </>
              ) : (
                "Crear"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
