// src/features/banos/hooks/useBanoTimer.ts
"use client";
import { useState, useEffect, useCallback, useRef } from "react";
import { banosService } from "../services/banosService";

const LIMITE_FALLBACK_SEG = 20 * 60;

export function useBanoTimer(idEmpleado: string | null) {
  const [limiteSeg, setLimiteSeg] = useState(LIMITE_FALLBACK_SEG);
  const [tiempoTranscurrido, setTiempoTranscurrido] = useState(0);
  const [exceso, setExceso] = useState(0);
  const [restante, setRestante] = useState(LIMITE_FALLBACK_SEG);
  const [activo, setActivo] = useState(false);
  const [loading, setLoading] = useState(false);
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

  // exceso y restante siempre derivados del total y del limite real
  useEffect(() => {
    setExceso(Math.max(0, tiempoTranscurrido - limiteSeg));
    setRestante(Math.max(0, limiteSeg - tiempoTranscurrido));
  }, [tiempoTranscurrido, limiteSeg]);

  // Sincronizacion con el servidor: el servidor dice cuantos segundos
  // lleva el turno abierto. El navegador solo suma +1 por segundo.
  const sincronizarConBackend = useCallback(async () => {
    if (!idEmpleado) return;
    try {
      const data = await banosService.obtenerExcesoDiario(idEmpleado);
      const limite = (data.limite_min ?? 20) * 60;
      setLimiteSeg(limite);
      const baseSeg = (data.tiempo_total_min ?? 0) * 60;
      const turnoSeg = data.turno_activo_segundos ?? null;
      setActivo(turnoSeg !== null);
      setTiempoTranscurrido(baseSeg + (turnoSeg ?? 0));
      if (turnoSeg !== null) arrancarIntervalo();
      else detenerIntervalo();
    } catch (err) {
      console.error("Error sincronizando exceso diario:", err);
    }
  }, [idEmpleado, arrancarIntervalo, detenerIntervalo]);

  // Hidratacion al montar / F5
  useEffect(() => {
    sincronizarConBackend();
    return detenerIntervalo;
  }, [sincronizarConBackend, detenerIntervalo]);

  // Despues de ocupar el baño: el servidor ya creo el turno,
  // solo sincroniza y deja que el intervalo corra.
  const iniciarTimer = useCallback(async () => {
    setLoading(true);
    await sincronizarConBackend();
    setLoading(false);
  }, [sincronizarConBackend]);

  // Despues de liberar: detiene el tick y resincroniza totales.
  const detenerTimer = useCallback(async () => {
    detenerIntervalo();
    setActivo(false);
    await sincronizarConBackend();
  }, [sincronizarConBackend, detenerIntervalo]);

  // Compatibilidad con el componente: ahora solo resincroniza.
  const hidratarEstado = useCallback(
    (
      _turnoActivo?: { hora_inicio: string } | null,
      _tiempoTotalMin?: number,
      _excesoMin?: number,
    ) => {
      sincronizarConBackend();
    },
    [sincronizarConBackend],
  );

  return {
    tiempoTranscurrido,
    exceso,
    restante,
    activo,
    loading,
    limiteSeg,
    iniciarTimer,
    detenerTimer,
    hidratarEstado,
    sincronizarConBackend,
    formatoTiempo: (segundos: number) => {
      const m = Math.floor(segundos / 60)
        .toString()
        .padStart(2, "0");
      const s = (segundos % 60).toString().padStart(2, "0");
      return `${m}:${s}`;
    },
  };
}
