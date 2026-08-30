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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Pencil, Loader2, Upload, X } from "lucide-react";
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
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    nombre: bano.nombre,
    piso: bano.piso ?? "0",
  });
  const [imagenFile, setImagenFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setFormData({
        nombre: bano.nombre,
        piso: bano.piso ?? "0",
      });
      setPreviewUrl(getUrlImagen(bano.url_imagen));
      setImagenFile(null);
    }
  }, [open, bano]);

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
    if (previewUrl && previewUrl.startsWith("blob:")) {
      URL.revokeObjectURL(previewUrl);
    }
    setPreviewUrl(getUrlImagen(bano.url_imagen));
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
          className="flex-1 bg-slate-200 hover:bg-slate-300 text-slate-800 dark:bg-slate-700 dark:hover:bg-slate-600 dark:text-white"
        >
          <Pencil size={16} className="mr-2" />
          Editar
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800">
        <DialogHeader>
          <DialogTitle className="text-slate-900 dark:text-white">
            Editar Baño
          </DialogTitle>
          <DialogDescription className="text-slate-600 dark:text-slate-400">
            Actualiza los datos del baño seleccionado.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label
              htmlFor="nombre"
              className="text-slate-700 dark:text-slate-300"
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
              className="bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400"
            />
          </div>
          <div className="space-y-2">
            <Label
              htmlFor="piso"
              className="text-slate-700 dark:text-slate-300"
            >
              Piso
            </Label>
            <Select
              value={formData.piso}
              onValueChange={(val) => setFormData({ ...formData, piso: val })}
              disabled={isLoading}
            >
              <SelectTrigger className="bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700">
                <SelectItem
                  value="0"
                  className="text-slate-900 dark:text-white"
                >
                  Planta Baja
                </SelectItem>
                <SelectItem
                  value="1"
                  className="text-slate-900 dark:text-white"
                >
                  Piso 1
                </SelectItem>
                <SelectItem
                  value="2"
                  className="text-slate-900 dark:text-white"
                >
                  Piso 2
                </SelectItem>
                <SelectItem
                  value="3"
                  className="text-slate-900 dark:text-white"
                >
                  Piso 3
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label className="text-slate-700 dark:text-slate-300">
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
                className="flex-1 gap-2 border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                disabled={isLoading}
              >
                <Upload size={16} />
                {imagenFile ? imagenFile.name : "Cambiar imagen"}
              </Button>
              {(imagenFile || bano.url_imagen) && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={removeImage}
                  disabled={isLoading}
                  className="text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <X size={16} />
                </Button>
              )}
            </div>
            {previewUrl && (
              <div className="relative h-32 w-full rounded-md overflow-hidden border border-slate-300 dark:border-slate-700">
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
              className="flex-1 border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              onClick={() => handleOpenChange(false)}
              disabled={isLoading}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              className="flex-1 bg-green-600 hover:bg-green-700 text-white"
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
