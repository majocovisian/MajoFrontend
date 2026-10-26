"use client";
import React, { useEffect, useState, useRef } from "react";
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
import { Pencil, Loader2, Upload, X } from "lucide-react";
import { usePlantas, formatPiso } from "../hooks/usePlantas";
import type { Bano, UpdateBanoDto } from "@/types/bano.types";
import { getUrlImagen } from "@/lib/imagen";

interface EditarBanoModalProps {
  bano: Bano;
  onActualizar: (
    id: string,
    data: UpdateBanoDto,
    imagen?: File,
  ) => Promise<void>;
}

export function EditarBanoModal({ bano, onActualizar }: EditarBanoModalProps) {
  const plantas = usePlantas();
  const [open, setOpen] = useState(false);
  const opcionesPiso =
    formatPiso(bano.piso) && !plantas.includes(formatPiso(bano.piso))
      ? [formatPiso(bano.piso), ...plantas]
      : plantas;
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    nombre: bano.nombre,
    piso: formatPiso(bano.piso),
  });
  const [imagenFile, setImagenFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [eliminarImagen, setEliminarImagen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setFormData({
        nombre: bano.nombre,
        piso: formatPiso(bano.piso),
      });
      setPreviewUrl(getUrlImagen(bano.url_imagen));
      setImagenFile(null);
      setEliminarImagen(false);
    }
  }, [open, bano]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImagenFile(file);
      setEliminarImagen(false);
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
    }
  };

  const removeImage = () => {
    setImagenFile(null);
    if (previewUrl && previewUrl.startsWith("blob:")) {
      URL.revokeObjectURL(previewUrl);
    }
    setPreviewUrl(null);
    setEliminarImagen(true);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!formData.nombre.trim()) return;
    setIsLoading(true);
    try {
      await onActualizar(
        bano.id,
        {
          nombre: formData.nombre,
          piso: formData.piso,
          eliminar_imagen: eliminarImagen,
        },
        imagenFile || undefined,
      );
      setOpen(false);
    } catch (error) {
      console.error("Error actualizando baño:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenChange = (newOpen: boolean) => {
    setOpen(newOpen);
    if (!newOpen) {
      if (previewUrl && previewUrl.startsWith("blob:")) {
        URL.revokeObjectURL(previewUrl);
      }
      setImagenFile(null);
      setPreviewUrl(null);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button
          size="sm"
          className="flex-1 rounded-full bg-slate-200 hover:bg-slate-300 text-slate-800 dark:bg-slate-700 dark:hover:bg-slate-600 dark:text-white"
        >
          <Pencil size={16} className="mr-2" />
          Editar
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 shadow-2xl dark:border-slate-700 dark:bg-slate-900 dark:text-white">
        <DialogHeader>
          <DialogTitle className="text-lg font-black text-[#004a99] dark:text-[#5C9DFF]">
            Editar Baño
          </DialogTitle>
          <DialogDescription className="text-slate-500 dark:text-slate-400">
            Actualiza los datos del baño seleccionado.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label
              htmlFor="nombre"
              className="text-[10px] font-black uppercase text-slate-500 dark:text-slate-300"
            >
              Nombre del baño
            </Label>
            <Input
              id="nombre"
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
              value={formData.piso}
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
                id="imagen-edit-upload"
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
                {imagenFile ? imagenFile.name : "Cambiar imagen"}
              </Button>
              {(imagenFile || (bano.url_imagen && !eliminarImagen)) && (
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
              className="h-9 flex-1 rounded-full text-[10px] font-black uppercase text-slate-500 border-slate-200 hover:bg-slate-100 dark:border-slate-700 dark:text-white dark:hover:bg-slate-800"
              onClick={() => handleOpenChange(false)}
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
                  Guardando...
                </>
              ) : (
                "Guardar"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
