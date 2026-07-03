"use client";

import { useState, useCallback } from "react";
import { toast } from "sonner";
import type { Bano, EstadoBano } from "@/types/bano.types";

export function useBanosManager(initialBanos: Bano[]) {
  const [banos, setBanos] = useState<Bano[]>(initialBanos);

  const cambiarEstado = useCallback(
    (banoId: string, nuevoEstado: EstadoBano, usuarioActual?: string | null) => {
      setBanos((prevBanos) =>
        prevBanos.map((bano) => {
          if (bano.id === banoId) {
            return {
              ...bano,
              estado: nuevoEstado,
              usuarioActual: usuarioActual || null,
            };
          }
          return bano;
        })
      );
    },
    []
  );

  const ocuparBano = useCallback(
    (banoId: string, nombreUsuario: string): boolean => {
      const bano = banos.find((b) => b.id === banoId);

      if (!bano) {
        toast.error("Baño no encontrado");
        return false;
      }

      if (bano.estado === "mantenimiento") {
        toast.error("El baño está en mantenimiento");
        return false;
      }

      if (bano.estado === "ocupado") {
        toast.error(
          `El baño está ocupado por ${bano.usuarioActual || "otro usuario"}`
        );
        return false;
      }

      cambiarEstado(banoId, "ocupado", nombreUsuario);
      toast.success("¡Ya puedes usar el baño!");
      return true;
    },
    [banos, cambiarEstado]
  );

  const liberarBano = useCallback(
    (banoId: string): boolean => {
      const bano = banos.find((b) => b.id === banoId);

      if (!bano) {
        toast.error("Baño no encontrado");
        return false;
      }

      if (bano.estado !== "ocupado" && bano.estado !== "mantenimiento") {
        toast.error("El baño no está en un estado que se pueda liberar");
        return false;
      }

      cambiarEstado(banoId, "desocupado", null);
      toast.success("Baño liberado correctamente");
      return true;
    },
    [banos, cambiarEstado]
  );

  const crearBano = useCallback((nuevoBano: Bano) => {
    setBanos((prevBanos) => [...prevBanos, nuevoBano]);
    toast.success("Baño creado exitosamente");
  }, []);

  const actualizarBano = useCallback((banoId: string, updates: Partial<Bano>) => {
    setBanos((prevBanos) =>
      prevBanos.map((bano) =>
        bano.id === banoId ? { ...bano, ...updates } : bano
      )
    );
    toast.success("Baño actualizado");
  }, []);

  const cambiarAMantenimiento = useCallback(
    (banoId: string): boolean => {
      const bano = banos.find((b) => b.id === banoId);

      if (!bano) {
        toast.error("Baño no encontrado");
        return false;
      }

      cambiarEstado(banoId, "mantenimiento", null);
      toast.success("Baño marcado para mantenimiento");
      return true;
    },
    [banos, cambiarEstado]
  );

  return {
    banos,
    setBanos,
    ocuparBano,
    liberarBano,
    crearBano,
    actualizarBano,
    cambiarAMantenimiento,
    cambiarEstado,
  };
}
