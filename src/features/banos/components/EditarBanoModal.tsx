// src/features/banos/components/EditarBanoModal.tsx
"use client";

import React, { useEffect, useState } from "react";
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
import { Pencil, Loader2 } from "lucide-react";
import type { Bano, UpdateBanoDto } from "@/types/bano.types";

interface EditarBanoModalProps {
  bano: Bano;
  onActualizar: (id: string, data: UpdateBanoDto) => Promise<void>;
}

export function EditarBanoModal({ bano, onActualizar }: EditarBanoModalProps) {
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    nombre: bano.nombre,
    piso: bano.piso ?? "0",
    imagenUrl: bano.imagenUrl ?? "",
  });

  useEffect(() => {
    if (open) {
      setFormData({
        nombre: bano.nombre,
        piso: bano.piso ?? "0",
        imagenUrl: bano.imagenUrl ?? "",
      });
    }
  }, [open, bano]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!formData.nombre.trim()) return;

    setIsLoading(true);
    try {
      await onActualizar(bano.id, {
        nombre: formData.nombre,
        piso: formData.piso,
        url_imagen: formData.imagenUrl || null,
      });
      setOpen(false);
    } catch (error) {
      console.error("Error actualizando baño:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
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

          <div className="space-y-2">
            <Label htmlFor="imagenUrl">URL de imagen</Label>
            <Input
              id="imagenUrl"
              value={formData.imagenUrl}
              onChange={(e) =>
                setFormData({ ...formData, imagenUrl: e.target.value })
              }
              disabled={isLoading}
            />
          </div>

          <div className="flex gap-2 pt-4">
            <Button
              type="button"
              variant="outline"
              className="flex-1"
              onClick={() => setOpen(false)}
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
                <Loader2 className="animate-spin h-4 w-4" />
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
