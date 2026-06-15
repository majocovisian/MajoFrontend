"use client";

import React, { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import type { Bano } from "@/types/bano.types";

interface CrearBanoModalProps {
  onCrear: (bano: Bano) => void;
}

export function CrearBanoModal({ onCrear }: CrearBanoModalProps) {
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({
    nombre: "",
    piso: "0",
    capacidad: "2",
    imagenUrl: "/images/bano-default.jpg",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.nombre.trim()) {
      toast.error("El nombre del baño es requerido");
      return;
    }

    const nuevoBano: Bano = {
      id: `BAN-${Date.now()}`,
      nombre: formData.nombre,
      estado: "desocupado",
      usuarioActual: null,
      imagenUrl: formData.imagenUrl,
      piso: parseInt(formData.piso),
      capacidad: parseInt(formData.capacidad),
      ultimaLimpieza: new Date().toLocaleString(),
      proximaLimpieza: new Date(Date.now() + 3 * 60 * 60 * 1000).toLocaleString(),
    };

    onCrear(nuevoBano);
    setOpen(false);
    setFormData({
      nombre: "",
      piso: "0",
      capacidad: "2",
      imagenUrl: "/images/bano-default.jpg",
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="bg-blue-600 hover:bg-blue-700 gap-2">
          <Plus size={18} />
          Crear Nuevo Baño
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Crear Nuevo Baño</DialogTitle>
          <DialogDescription>
            Ingresa los detalles del nuevo baño
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="nombre">Nombre del Baño</Label>
            <Input
              id="nombre"
              placeholder="Ej: Baño Planta 1 - Varones"
              value={formData.nombre}
              onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="piso">Piso</Label>
              <Select value={formData.piso} onValueChange={(val) => setFormData({ ...formData, piso: val })}>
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
              <Select value={formData.capacidad} onValueChange={(val) => setFormData({ ...formData, capacidad: val })}>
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
            <Label htmlFor="imagenUrl">URL de Imagen</Label>
            <Input
              id="imagenUrl"
              placeholder="https://example.com/bano.jpg"
              value={formData.imagenUrl}
              onChange={(e) => setFormData({ ...formData, imagenUrl: e.target.value })}
            />
          </div>

          <div className="flex gap-2 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              className="flex-1"
            >
              Cancelar
            </Button>
            <Button type="submit" className="flex-1 bg-green-600 hover:bg-green-700">
              Crear
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
