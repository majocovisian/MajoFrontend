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

  // ✅ Lista de baños EN VIVO: ocupado/disponible/cambiado cambia al instante para todos
  useEffect(() => {
    const socket = getSocketBanos();
    if (!socket) return;

    const handleActualizado = (data: any) => {
      const { tipo, bano, id } = data ?? {};

      // ⚠️ CORREGIDO: Se eliminaron los espacios en blanco dentro de los strings
      if (tipo === "bano_eliminado") {
        if (bano) {
          setBanos((prev) =>
            prev.some((item) => item.id === bano.id)
              ? prev.map((item) => (item.id === bano.id ? bano : item))
              : prev,
          );
        } else {
          setBanos((prev) => prev.filter((item) => item.id !== String(id)));
        }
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

    // ⚠️ CORREGIDO: Se eliminó el espacio en blanco en el nombre del evento
    socket.on("bano:actualizado", handleActualizado);

    return () => {
      socket.off("bano:actualizado", handleActualizado);
    };
  }, []);

  // Si el evento es mío, refresca mi exceso sin F5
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

  // ✅ OCUPAR: socket con ACK + timeout → fallback REST (nunca se cuelga)
  const ocupar = async (idBano: string) => {
    const socket = getSocketBanos();
    if (socket?.connected) {
      try {
        const res: any = await new Promise((resolve, reject) => {
          const t = setTimeout(
            () => reject(new Error("timeout socket baños")),
            2500,
          );
          socket.emit("bano:ocupar", { id_bano: idBano }, (r: any) => {
            clearTimeout(t);
            resolve(r);
          });
        });

        if (res?.ok) {
          await refrescarExceso();
          return res;
        }
        throw new Error(res?.error || "Error al ocupar baño");
      } catch (e) {
        console.warn("[useBanos] socket falló → uso REST", e);
      }
    }
    const out = await banosService.ocupar(idBano);
    await refrescarExceso();
    return out;
  };

  // ✅ LIBERAR: mismo patrón
  const liberar = async () => {
    const socket = getSocketBanos();
    if (socket?.connected) {
      try {
        const res: any = await new Promise((resolve, reject) => {
          const t = setTimeout(
            () => reject(new Error("timeout socket baños")),
            2500,
          );
          socket.emit("bano:liberar", {}, (r: any) => {
            clearTimeout(t);
            resolve(r);
          });
        });

        if (res?.ok) {
          await refrescarExceso();
          return res;
        }
        throw new Error(res?.error || "Error al liberar baño");
      } catch (e) {
        console.warn("[useBanos] socket falló → uso REST", e);
      }
    }
    const out = await banosService.liberar();
    await refrescarExceso();
    return out;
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
