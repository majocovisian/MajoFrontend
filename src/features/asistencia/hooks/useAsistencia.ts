// src/features/asistencia/hooks/useAsistencia.ts
"use client";
import { useState, useEffect, useCallback } from "react";
import { asistenciaService, type EstadoDiaResponse } from "../services/asistenciaService";
import { getSocketAsistencia, getSocketBanos, getSocketEstadisticas, getSocketHorarios } from "@/lib/socket";
import type { TipoMarca } from "@/types/asistencia.types";

export interface HorarioHoy {
  es_laborable: boolean;
  hora_entrada: string | null;
  hora_salida: string | null;
}

export function useAsistencia(empleadoId: string | undefined) {
  const [estado, setEstado] = useState<EstadoDiaResponse | null>(null);
  const [horarioHoy, setHorarioHoy] = useState<HorarioHoy | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const cargarEstado = useCallback(async (silencioso = false) => {
    if (!empleadoId) return;
    try {
      if (!silencioso) setLoading(true);
      const data = await asistenciaService.obtenerEstadoDelDia(empleadoId);
      setEstado(data);
      setHorarioHoy((data as any)?.horarioHoy ?? null);
      setError(null);
    } catch (err: any) {
      if (!silencioso) setError(err.response?.data?.message || "Error cargando estado");
    } finally {
      if (!silencioso) setLoading(false);
    }
  }, [empleadoId]);

  useEffect(() => { cargarEstado(); }, [cargarEstado]);

  useEffect(() => {
    const sAsis = getSocketAsistencia();
    const sBanos = getSocketBanos();
    const sEst = getSocketEstadisticas();
    const sHorarios = getSocketHorarios();
    const handleChange = (data: any) => {
      const idEv = String(data?.id_empleado ?? data?.registro?.id_empleado ?? "");
      if (idEv && idEv !== String(empleadoId)) return;
      cargarEstado(true);
    };
    const handleBano = (data: any) => {
      const idEv = String(data?.id_empleado ?? "");
      if (idEv && idEv !== String(empleadoId)) return;
      cargarEstado(true);
    };
    const handleEdit = ({ payload }: any) => {
      const idEv = String(payload?.id_empleado ?? "");
      if (idEv && idEv !== String(empleadoId)) return;
      cargarEstado(true);
    };
    const handleHorarioActualizado = () => {
      cargarEstado(true);
    };
    sAsis?.on("asistencia:registro_actualizado", handleChange);
    sAsis?.on("asistencia:cambio", handleChange);
    sBanos?.on("bano:actualizado", handleBano);
    sEst?.on("estadisticas:registro", handleEdit);
    sHorarios?.on("horarios:actualizado", handleHorarioActualizado);
    return () => {
      sAsis?.off("asistencia:registro_actualizado", handleChange);
      sAsis?.off("asistencia:cambio", handleChange);
      sBanos?.off("bano:actualizado", handleBano);
      sEst?.off("estadisticas:registro", handleEdit);
      sHorarios?.off("horarios:actualizado", handleHorarioActualizado);
    };
  }, [empleadoId, cargarEstado]);

  useEffect(() => {
    const iv = setInterval(() => cargarEstado(true), 60_000);
    return () => clearInterval(iv);
  }, [cargarEstado]);

  const marcarTiempo = useCallback(async (tipo: TipoMarca) => {
    const socket = getSocketAsistencia();
    if (socket?.connected) {
      try {
        const res: any = await new Promise((resolve, reject) => {
          const t = setTimeout(() => reject(new Error("timeout socket")), 2500);
          socket.emit("asistencia:registrar", { tipo }, (r: any) => {
            clearTimeout(t);
            resolve(r);
          });
        });
        if (res?.ok) {
          await cargarEstado(true);
          return res;
        }
        throw new Error(res?.error || "Error al marcar");
      } catch (e) {
        console.warn("[useAsistencia] socket falló → uso REST", e);
      }
    }
    await asistenciaService.registrarTiempo(tipo);
    await cargarEstado(true);
  }, [cargarEstado]);

  return {
    registro: estado?.registro ?? null,
    reporte: estado?.reporte ?? null,
    turnoBanoActivo: estado?.turnoBanoActivo ?? null,
    banoDiario: estado?.banoDiario ?? null,
    horarioHoy: estado?.horarioHoy ?? null,
    limites: estado?.limites ?? null,
    loading,
    error,
    marcarTiempo,
    recargar: () => cargarEstado(),
  };
}