// src/features/asistencia/hooks/useAsistencia.ts
"use client";
import { useState, useEffect, useCallback } from "react";
import {
  asistenciaService,
  type EstadoDiaResponse,
} from "../services/asistenciaService";
import {
  getSocketAsistencia,
  getSocketBanos,
  getSocketEstadisticas,
} from "@/lib/socket";
import type { TipoMarca } from "@/types/asistencia.types";

export function useAsistencia(empleadoId: string | undefined) {
  const [estado, setEstado] = useState<EstadoDiaResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // ✅ silencioso = true → refresco sin spinner ni parpadeo (tiempo real)
  const cargarEstado = useCallback(
    async (silencioso = false) => {
      if (!empleadoId) return;
      try {
        if (!silencioso) setLoading(true);
        const data = await asistenciaService.obtenerEstadoDelDia(empleadoId);
        setEstado(data);
        setError(null);
      } catch (err: any) {
        if (!silencioso)
          setError(err.response?.data?.message || "Error cargando estado");
      } finally {
        if (!silencioso) setLoading(false);
      }
    },
    [empleadoId],
  );

  // Carga inicial del estado del día (F5-friendly)
  useEffect(() => {
    cargarEstado();
  }, [cargarEstado]);

  // ✅ Socket /asistencia: refresco COMPLETO (registro + reporte recalculado)
  //    Antes solo parcheaba `registro` y el reporte quedaba viejo hasta F5.
  useEffect(() => {
    const socket = getSocketAsistencia();
    if (!socket) return;
    const handleChange = (data: any) => {
      const idEv = String(
        data?.id_empleado ?? data?.registro?.id_empleado ?? "",
      );
      if (idEv && idEv !== String(empleadoId)) return;
      cargarEstado(true);
    };
    // El gateway emite ambos eventos; escuchar los dos garantiza cobertura
    socket.on("asistencia:registro_actualizado", handleChange);
    socket.on("asistencia:cambio", handleChange);
    return () => {
      socket.off("asistencia:registro_actualizado", handleChange);
      socket.off("asistencia:cambio", handleChange);
    };
  }, [empleadoId, cargarEstado]);

  // ✅ NUEVO Socket /banos: el temporizador y el estado del baño en vivo
  //    (ocupar/liberar/liberación automática refrescan el panel sin F5)
  useEffect(() => {
    const socket = getSocketBanos();
    if (!socket) return;
    const handleBano = (data: any) => {
      const idEv = String(data?.id_empleado ?? "");
      if (idEv && idEv !== String(empleadoId)) return;
      cargarEstado(true);
    };
    socket.on("bano:actualizado", handleBano);
    return () => {
      socket.off("bano:actualizado", handleBano);
    };
  }, [empleadoId, cargarEstado]);

  // ✅ NUEVO Socket /estadisticas: si el admin edita/borra mi día con el
  //    lápiz, mi panel se refresca al instante
  useEffect(() => {
    const socket = getSocketEstadisticas();
    if (!socket) return;
    const handleEdit = ({ payload }: any) => {
      const idEv = String(payload?.id_empleado ?? "");
      if (idEv && idEv !== String(empleadoId)) return;
      cargarEstado(true);
    };
    socket.on("estadisticas:registro", handleEdit);
    return () => {
      socket.off("estadisticas:registro", handleEdit);
    };
  }, [empleadoId, cargarEstado]);

  // Marcar tiempo vía socket (respuesta síncrona)
  const marcarTiempo = async (tipo: TipoMarca) => {
    const socket = getSocketAsistencia();
    if (!socket) throw new Error("Socket de asistencia no conectado");
    return new Promise((resolve, reject) => {
      socket.emit("asistencia:registrar", { tipo }, (res: any) => {
        if (res?.ok) resolve(res);
        else reject(new Error(res?.error || "Error al marcar tiempo"));
      });
    });
  };

  return {
    registro: estado?.registro ?? null,
    reporte: estado?.reporte ?? null,
    turnoBanoActivo: estado?.turnoBanoActivo ?? null,
    banoDiario: estado?.banoDiario ?? null,
    loading,
    error,
    marcarTiempo,
    recargar: () => cargarEstado(),
  };
}
