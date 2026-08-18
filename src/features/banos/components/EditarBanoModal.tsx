// src/features/banos/components/EditarBanoModal.tsx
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
import type { Bano, UpdateBanoDto } from "@/types/bano.types"; // ✅ ruta corregida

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
      // Mostrar imagen existente como preview inicial
      if (bano.url_imagen) {
        setPreviewUrl(bano.url_imagen);
      } else {
        setPreviewUrl(null);
      }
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
    setPreviewUrl(bano.url_imagen || null);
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
        <Button variant="outline" size="sm" className="flex-1">
          <Pencil size={16} className="mr-2" /> Editar
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Editar Baño</DialogTitle>
          <DialogDescription>
            Actualiza los datos del baño seleccionado.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="nombre">Nombre del baño</Label>
            <Input
              id="nombre"
              value={formData.nombre}
              onChange={(e) =>
                setFormData({ ...formData, nombre: e.target.value })
              }
              required
              disabled={isLoading}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="piso">Piso</Label>
            <Select
              value={formData.piso}
              onValueChange={(val) => setFormData({ ...formData, piso: val })}
              disabled={isLoading}
            >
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

          {/* ✅ UPLOAD DE IMAGEN REAL */}
          <div className="space-y-2">
            <Label>Imagen del Baño</Label>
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
                className="flex-1 gap-2"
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
                >
                  <X size={16} />
                </Button>
              )}
            </div>

            {/* Preview */}
            {previewUrl && (
              <div className="relative h-32 w-full rounded-md overflow-hidden border">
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
              className="flex-1"
              onClick={() => handleOpenChange(false)}
              disabled={isLoading}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              className="flex-1 bg-green-600 hover:bg-green-700"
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
