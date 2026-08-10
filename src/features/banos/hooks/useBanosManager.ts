// src/features/banos/hooks/useBanosManager.ts
"use client";

import { useState, useCallback, useEffect } from "react";
import { toast } from "sonner";
import type { Bano, UpdateBanoDto } from "@/types/bano.types";
import { banosService } from "../services/banosService";

export function useBanosManager() {
  const [banos, setBanos] = useState<Bano[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Carga inicial desde API
  useEffect(() => {
    async function loadBanos() {
      try {
        setIsLoading(true);
        const data = await banosService.getBanos();
        setBanos(data);
      } catch (error) {
        console.error("Error cargando baños:", error);
        toast.error("No se pudieron cargar los baños");
        setBanos([]);
      } finally {
        setIsLoading(false);
      }
    }
    loadBanos();
  }, []);

  // Helper para actualización optimista + rollback seguro
  const optimisticUpdate = useCallback(
    async (
      banoId: string,
      tempState: Partial<Bano>,
      apiCall: () => Promise<any>,
    ) => {
      // 1. Actualizar UI inmediatamente (Optimistic)
      setBanos((prev) =>
        prev.map((b) => (b.id === banoId ? { ...b, ...tempState } : b)),
      );

      try {
        // 2. Llamar al backend
        await apiCall();
        return true;
      } catch (error) {
        // 3. Revertir si falla la API (Rollback)
        setBanos((prev) =>
          prev.map((b) =>
            b.id === banoId
              ? {
                ...b,
                ...Object.fromEntries(
                  Object.entries(tempState).map(([k]) => [k, undefined]),
                ),
              }
              : b,
          ),
        );
        console.error("Error en operación de baño:", error);
        return false;
      }
    },
    [],
  );

  const ocuparBano = useCallback(
    async (banoId: string, empleadoId: string) => {
      const bano = banos.find((b) => b.id === banoId);

      if (!bano || bano.estado !== "disponible") {
        toast.error(
          bano?.estado === "mantenimiento"
            ? "Baño en mantenimiento"
            : "Baño no disponible",
        );
        return false;
      }

      const success = await optimisticUpdate(
        banoId,
        { estado: "ocupado", usuarioActual: "Procesando..." },
        () => banosService.ocuparBano(banoId, empleadoId),
      );

      if (success) toast.success("¡Ya puedes usar el baño!");
      return success;
    },
    [banos, optimisticUpdate],
  );

  // ✅ CORRECCIÓN: empleadoId es opcional para permitir liberación por Admin/Sup
  const liberarBano = useCallback(
    async (banoId: string, empleadoId?: string) => {
      const bano = banos.find((b) => b.id === banoId);

      if (!bano || bano.estado !== "ocupado") {
        toast.error("El baño no está ocupado actualmente");
        return false;
      }

      const success = await optimisticUpdate(
        banoId,
        { estado: "disponible", usuarioActual: null },
        () => banosService.liberarBano(banoId, empleadoId), // Pasa undefined si es admin
      );

      if (success) toast.success("Baño liberado correctamente");
      return success;
    },
    [banos, optimisticUpdate],
  );

  const cambiarAMantenimiento = useCallback(
    async (banoId: string) => {
      const success = await optimisticUpdate(
        banoId,
        { estado: "mantenimiento", usuarioActual: null },
        () => banosService.mantenimientoBano(banoId),
      );

      if (success) toast.success("Baño marcado para mantenimiento");
      return success;
    },
    [optimisticUpdate],
  );

  const crearBano = useCallback(async (data: FormData) => {
    try {
      const nuevo = await banosService.crearBano(data);
      setBanos((prev) => [nuevo, ...prev]);
      toast.success("Baño creado exitosamente");
      return nuevo;
    } catch (error) {
      toast.error("No se pudo crear el baño");
      throw error;
    }
  }, []);

  const actualizarBano = useCallback(
    async (banoId: string, data: UpdateBanoDto) => {
      try {
        const actualizado = await banosService.actualizarBano(banoId, data);
        setBanos((prev) =>
          prev.map((b) => (b.id === banoId ? actualizado : b)),
        );
        toast.success("Baño actualizado");
        return actualizado;
      } catch (error) {
        toast.error("No se pudo actualizar el baño");
        throw error;
      }
    },
    [],
  );

  const eliminarBano = useCallback(async (banoId: string) => {
    try {
      await banosService.eliminarBano(banoId);
      setBanos((prev) => prev.filter((b) => b.id !== banoId));
      toast.success("Baño eliminado correctamente");
      return true;
    } catch (error) {
      console.error("Error eliminando baño:", error);
      toast.error("No se pudo eliminar el baño");
      throw error;
    }
  }, []);


  return {
    banos,
    isLoading,
    ocuparBano,
    liberarBano,
    crearBano,
    actualizarBano,
    cambiarAMantenimiento,
    eliminarBano,
  };
}
