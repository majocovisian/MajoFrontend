"use client";

import React, { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Pencil } from "lucide-react";
import { toast } from "sonner";
import type { Bano } from "@/types/bano.types";

interface EditarBanoModalProps {
  bano: Bano;
  onActualizar: (banoId: string, updates: Partial<Bano>) => void;
}

export function EditarBanoModal({ bano, onActualizar }: EditarBanoModalProps) {
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({
    nombre: bano.nombre,
    piso: bano.piso?.toString() ?? "0",
    capacidad: bano.capacidad?.toString() ?? "2",
    imagenUrl: bano.imagenUrl,
  });

  useEffect(() => {
    if (open) {
      setFormData({
        nombre: bano.nombre,
        piso: bano.piso?.toString() ?? "0",
        capacidad: bano.capacidad?.toString() ?? "2",
        imagenUrl: bano.imagenUrl,
      });
    }
  }, [open, bano]);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();

    if (!formData.nombre.trim()) {
      toast.error("El nombre del baño es requerido");
      return;
    }

    onActualizar(bano.id, {
      nombre: formData.nombre,
      piso: parseInt(formData.piso, 10),
      capacidad: parseInt(formData.capacidad, 10),
      imagenUrl: formData.imagenUrl,
    });
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="flex-1">
          <Pencil size={16} /> Editar
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Editar Baño</DialogTitle>
          <DialogDescription>Actualiza los datos del baño seleccionado.</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="nombre">Nombre del baño</Label>
            <Input
              id="nombre"
              value={formData.nombre}
              onChange={(event) => setFormData({ ...formData, nombre: event.target.value })}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="piso">Piso</Label>
              <Select value={formData.piso} onValueChange={(value) => setFormData({ ...formData, piso: value })}>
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
              <Label htmlFor="capacidad">Capacidad</Label>
              <Select value={formData.capacidad} onValueChange={(value) => setFormData({ ...formData, capacidad: value })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">1 Persona</SelectItem>
                  <SelectItem value="2">2 Personas</SelectItem>
                  <SelectItem value="3">3 Personas</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="imagenUrl">URL de imagen</Label>
            <Input
              id="imagenUrl"
              value={formData.imagenUrl}
              onChange={(event) => setFormData({ ...formData, imagenUrl: event.target.value })}
            />
          </div>

          <div className="flex gap-2 pt-4">
            <Button
              type="button"
              variant="outline"
              className="flex-1"
              onClick={() => setOpen(false)}
            >
              Cancelar
            </Button>
            <Button type="submit" className="flex-1 bg-green-600 hover:bg-green-700">
              Guardar
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
