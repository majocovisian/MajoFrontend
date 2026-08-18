// src/features/banos/hooks/useBanos.ts
"use client";
import { useState, useEffect, useCallback } from "react";
import { banosService } from "../services/banosService";
import { getSocketBanos } from "@/lib/socket";
import type { Bano, ExcesoDiarioResponse } from "@/types/bano.types";

export function useBanos(empleadoId: string | undefined) {
  const [banos, setBanos] = useState<Bano[]>([]);
  const [exceso, setExceso] = useState<ExcesoDiarioResponse | null>(null);
  const [loading, setLoading] = useState(true);

  const cargar = useCallback(async () => {
    if (!empleadoId) return;
    try {
      setLoading(true);
      const [lista, exc] = await Promise.all([
        banosService.listar(),
        banosService.obtenerExcesoDiario(empleadoId),
      ]);
      setBanos(lista);
      setExceso(exc);
    } catch (err) {
      console.error("Error cargando baños", err);
    } finally {
      setLoading(false);
    }
  }, [empleadoId]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const refrescarExceso = useCallback(async () => {
    if (!empleadoId) return;
    try {
      const exc = await banosService.obtenerExcesoDiario(empleadoId);
      setExceso(exc);
    } catch (e) {
      console.error("Error refrescando exceso:", e);
    }
  }, [empleadoId]);

  // Lista de baños en vivo (ocupado/disponible/mantenimiento)
  useEffect(() => {
    const socket = getSocketBanos();
    if (!socket) return;
    const handleActualizado = (data: any) => {
      const { tipo, bano, id } = data ?? {};
      if (tipo === "bano_eliminado") {
        setBanos((prev) => prev.filter((b) => b.id !== String(id)));
        return;
      }
      if (tipo === "bano_creado" && bano) {
        setBanos((prev) => [...prev, bano]);
        return;
      }
      if (bano) {
        setBanos((prev) => {
          const existe = prev.some((b) => b.id === bano.id);
          return existe
            ? prev.map((b) => (b.id === bano.id ? bano : b))
            : [...prev, bano];
        });
      }
    };
    socket.on("bano:actualizado", handleActualizado);
    return () => {
      socket.off("bano:actualizado", handleActualizado);
    };
  }, []);

  // Si el evento es mio, refresca mi exceso sin F5
  useEffect(() => {
    const socket = getSocketBanos();
    if (!socket || !empleadoId) return;
    const handleMio = (data: any) => {
      const idEv = String(data?.id_empleado ?? "");
      if (idEv && idEv === String(empleadoId)) refrescarExceso();
    };
    socket.on("bano:actualizado", handleMio);
    return () => {
      socket.off("bano:actualizado", handleMio);
    };
  }, [empleadoId, refrescarExceso]);

  const ocupar = async (idBano: string) => {
    const socket = getSocketBanos();
    if (!socket) throw new Error("Socket de baños no conectado");
    return new Promise((resolve, reject) => {
      socket.emit("bano:ocupar", { id_bano: idBano }, (res: any) => {
        if (res?.ok) resolve(res);
        else reject(new Error(res?.error || "Error al ocupar baño"));
      });
    });
  };

  const liberar = async () => {
    const socket = getSocketBanos();
    if (!socket) throw new Error("Socket de baños no conectado");
    return new Promise<void>((resolve, reject) => {
      socket.emit("bano:liberar", {}, (res: any) => {
        if (res?.ok) {
          refrescarExceso().finally(() => resolve());
        } else {
          reject(new Error(res?.error || "Error al liberar baño"));
        }
      });
    });
  };

  return {
    banos,
    exceso,
    loading,
    ocupar,
    liberar,
    recargar: cargar,
    refrescarExceso,
  };
}
