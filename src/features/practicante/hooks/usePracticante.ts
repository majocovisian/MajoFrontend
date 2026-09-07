// src/features/practicante/hooks/usePracticante.ts
"use client";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { practicanteService } from "../services/practicanteService";
import type { EstadoPracticante } from "../services/practicanteService";

const CUOTA_SEMANA_MIN = 2400; // 40h

export function usePracticante(activo: boolean) {
  const [estado, setEstado] = useState<EstadoPracticante | null>(null);
  const [loading, setLoading] = useState<string | null>(null);
  const [fetchedAt, setFetchedAt] = useState(0);
  const [extraMin, setExtraMin] = useState(0);

  const cargar = useCallback(async () => {
    try {
      const e = await practicanteService.estado();
      setEstado(e);
      setFetchedAt(Date.now());
    } catch (err) {
      console.error("practicante/estado:", err);
    }
  }, []);

  useEffect(() => {
    if (activo) cargar();
  }, [activo, cargar]);

  // ✅ Contador en vivo solo si hay sesión abierta o pausa activa
  useEffect(() => {
    const updateTimer = () => {
      if (!fetchedAt || !estado) {
        setExtraMin(0);
        return;
      }

      let calculated = 0;
      if (estado.sesionAbierta) {
        calculated = Math.floor((Date.now() - fetchedAt) / 60_000);
      } else if (estado.pausaActiva && estado.pausaInicio) {
        const pausaStart = new Date(estado.pausaInicio).getTime();
        calculated = Math.floor(
          (Date.now() - Math.max(fetchedAt, pausaStart)) / 60_000,
        );
      }
      setExtraMin(calculated);
    };

    updateTimer();

    const hasActivity =
      estado?.sesionAbierta || (estado?.pausaActiva && estado.pausaInicio);
    if (!hasActivity) return;

    const t = setInterval(updateTimer, 60_000);
    return () => clearInterval(t);
  }, [estado, fetchedAt]);

  const run = async (fn: () => Promise<any>, name: string) => {
    if (loading) return;
    setLoading(name);
    try {
      await fn();
      await cargar();

      const successMessages: Record<string, string> = {
        entrada: "Entrada registrada",
        reanudar: "Sesión reanudada",
        pausa: "Pausa iniciada",
        parar: "Horas congeladas",
        fin: "Día finalizado",
      };
      toast.success(successMessages[name] || "Acción completada");
    } catch (e: any) {
      const msg = e?.message || "No se pudo completar la acción";
      if (msg.includes("sesión activa")) toast.warning(msg);
      else if (msg.includes("finalizado")) toast.info(msg);
      else toast.error(msg);
    } finally {
      setLoading(null);
    }
  };

  const fmtHM = (min: number) =>
    `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;

  return {
    estado,
    loading,
    fmtHM,
    sesionAbierta: estado?.sesionAbierta ?? false,
    diaFinalizado: estado?.diaFinalizado ?? false,
    minutosHoy: (estado?.minutosHoy ?? 0) + extraMin,
    minutosSemana: (estado?.minutosSemana ?? 0) + extraMin,
    debidasSemana: Math.max(
      0,
      CUOTA_SEMANA_MIN - (estado?.minutosSemana ?? 0) - extraMin,
    ),
    minutosMes: estado?.minutosMes ?? 0,
    debidasMes: estado?.debidasMes ?? 0,
    extrasMes: estado?.extrasMes ?? 0,
    pausaActiva: estado?.pausaActiva ?? null,
    breakUsado: estado?.breakUsado ?? false,
    almuerzoUsado: estado?.almuerzoUsado ?? false,
    pausaInicio: estado?.pausaInicio ?? null,
    banoUsadoSeg: estado?.banoUsadoSeg ?? 0,
    entrada: () => run(practicanteService.entrada, "entrada"),
    reanudar: () => run(practicanteService.reanudar, "reanudar"), // ✅ Usa el nuevo endpoint
    pausa: (tipo?: "break" | "almuerzo" | "bano") =>
      run(() => practicanteService.pausa(tipo), "pausa"),
    pararHoras: () => run(practicanteService.pararHoras, "parar"),
    finalizarDia: () => run(practicanteService.finalizarDia, "fin"),
  };
}
