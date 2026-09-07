// src/features/banos/hooks/useBanoTimer.ts
"use client";
import { useState, useEffect, useCallback, useRef } from "react";
import { banosService } from "../services/banosService";
import { getSocketBanos } from "@/lib/socket";

const LIMITE_FALLBACK_SEG = 20 * 60;

export function useBanoTimer(idEmpleado: string | null = null) {
  const [limiteSeg, setLimiteSeg] = useState(LIMITE_FALLBACK_SEG);
  const [tiempoTranscurrido, setTiempoTranscurrido] = useState(0); // ✅ usado HOY (cerrados + actual)
  const [exceso, setExceso] = useState(0);
  const [restante, setRestante] = useState(LIMITE_FALLBACK_SEG); // ✅ remanente HOY
  const [activo, setActivo] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isInBano, setIsInBano] = useState(false);
  const [activeBano, setActiveBano] = useState<{ banoId: string; nombre: string } | null>(null);
  const [records, setRecords] = useState<Array<any>>([]);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const detenerIntervalo = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const arrancarIntervalo = useCallback(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    intervalRef.current = setInterval(() => {
      setTiempoTranscurrido((prev) => prev + 1);
    }, 1000);
  }, []);

  const formatDuracion = useCallback((segundos = 0) => {
    const total = Math.max(0, Math.floor(segundos));
    const horas = Math.floor(total / 3600);
    const minutos = Math.floor((total % 3600) / 60);
    const segundosRestantes = total % 60;
    return `${String(horas).padStart(2, "0")}:${String(minutos).padStart(2, "0")}:${String(segundosRestantes).padStart(2, "0")}`;
  }, []);

  const startBanoUsage = useCallback(async (banoId: string, banoNombre: string, _empleadoNombre?: string) => {
    setActiveBano({ banoId, nombre: banoNombre });
    setIsInBano(true);
    setActivo(true);
    setTiempoTranscurrido((prev) => Math.max(prev, 0));
    const now = new Date();
    setRecords((prev) => {
      const existing = prev.some((record) => record?.banoId === banoId && record?.horaSalida === "En uso");
      if (existing) return prev;
      return [
        ...prev,
        {
          banoId,
          banoNombre,
          horaEntrada: now.toLocaleTimeString("es-PE", {
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
            hour12: false,
          }),
          horaSalida: "En uso",
          duracionSegundos: tiempoTranscurrido,
        },
      ];
    });
    arrancarIntervalo();
  }, [arrancarIntervalo, tiempoTranscurrido]);

  const endBanoUsage = useCallback(() => {
    const record = activeBano
      ? {
          banoId: activeBano.banoId,
          banoNombre: activeBano.nombre,
          horaEntrada: new Date().toLocaleTimeString("es-PE", {
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
            hour12: false,
          }),
          horaSalida: new Date().toLocaleTimeString("es-PE", {
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
            hour12: false,
          }),
          duracionSegundos: tiempoTranscurrido,
        }
      : null;

    setIsInBano(false);
    setActivo(false);
    setActiveBano(null);
    detenerIntervalo();

    if (record) {
      setRecords((prev) => [
        ...prev,
        {
          ...record,
          horaEntrada: record.horaEntrada,
          horaSalida: record.horaSalida,
        },
      ]);
    }

    return record;
  }, [activeBano, detenerIntervalo, tiempoTranscurrido]);

  const getAllRecords = useCallback(() => records, [records]);

  // exceso y restante siempre derivados del total diario
  useEffect(() => {
    setExceso(Math.max(0, tiempoTranscurrido - limiteSeg));
    setRestante(Math.max(0, limiteSeg - tiempoTranscurrido));
  }, [tiempoTranscurrido, limiteSeg]);

  // ✅ El servidor es la fuente de verdad: usado = cerrados + turno actual (en segundos)
  const sincronizarConBackend = useCallback(async () => {
    if (!idEmpleado) return;
    try {
      const data = await banosService.obtenerExcesoDiario(idEmpleado);
      const limite = (data.limite_min ?? 20) * 60;
      setLimiteSeg(limite);

      const activoSeg = data.turno_activo_segundos ?? null;
      const usadoSeg =
        (data as any).usado_total_segundos ??
        (data.tiempo_total_min ?? 0) * 60 + (activoSeg ?? 0);

      setActivo(activoSeg !== null);
      setTiempoTranscurrido(usadoSeg); // ✅ nunca parte de 0 si ya usaste baño hoy

      if (activoSeg !== null) arrancarIntervalo();
      else detenerIntervalo();
    } catch (err) {
      console.error("Error sincronizando exceso diario:", err);
    }
  }, [idEmpleado, arrancarIntervalo, detenerIntervalo]);

  // Hidratación al montar / F5
  useEffect(() => {
    sincronizarConBackend();
    return detenerIntervalo;
  }, [sincronizarConBackend, detenerIntervalo]);

  // ✅ Resincroniza periódicamente para detectar liberación automática u otro dispositivo.
  // Los cambios normales llegan por Socket.IO; este polling es solo respaldo.
  useEffect(() => {
    if (!idEmpleado) return;
    const iv = setInterval(() => sincronizarConBackend(), 30_000);
    return () => clearInterval(iv);
  }, [sincronizarConBackend]);

  // ✅ Resincroniza AL INSTANTE cuando ocurre un evento MIO de baño (ocupar/liberar)
  useEffect(() => {
    const socket = getSocketBanos();
    if (!socket || !idEmpleado) return;
    const handleMio = (data: any) => {
      const idEv = String(data?.id_empleado ?? "");
      if (idEv && idEv === String(idEmpleado)) sincronizarConBackend();
    };
    socket.on("bano:actualizado", handleMio);
    return () => {
      socket.off("bano:actualizado", handleMio);
    };
  }, [idEmpleado, sincronizarConBackend]);

  const iniciarTimer = useCallback(async () => {
    setLoading(true);
    await sincronizarConBackend();
    setLoading(false);
  }, [sincronizarConBackend]);

  const detenerTimer = useCallback(async () => {
    detenerIntervalo();
    setActivo(false);
    // ✅ Pequeña pausa para que al backend le dé tiempo a guardar hora_fin
    await new Promise((resolve) => setTimeout(resolve, 250));
    await sincronizarConBackend();
  }, [sincronizarConBackend, detenerIntervalo]);

  useEffect(() => {
    setIsInBano(activo);
  }, [activo]);

  return {
    tiempoTranscurrido,
    exceso,
    restante,
    activo,
    isInBano,
    activeBano,
    loading,
    limiteSeg,
    iniciarTimer,
    detenerTimer,
    sincronizarConBackend,
    startBanoUsage,
    endBanoUsage,
    getAllRecords,
    formatDuracion,
    formatoTiempo: (segundos: number) => {
      const m = Math.floor(segundos / 60)
        .toString()
        .padStart(2, "0");
      const s = (segundos % 60).toString().padStart(2, "0");
      return `${m}:${s}`;
    },
  };
}