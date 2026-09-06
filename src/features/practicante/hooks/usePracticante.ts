// src/features/practicante/hooks/usePracticante.ts
"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { practicanteService } from "../services/practicanteService";
import type { EstadoPracticante } from "../services/practicanteService";

const CUOTA_SEMANA_MIN = 2400; // 40h

export function usePracticante(activo: boolean) {
    const [estado, setEstado] = useState<EstadoPracticante | null>(null);
    const [loading, setLoading] = useState<string | null>(null);
    const [fetchedAt, setFetchedAt] = useState(0);
    const [tick, setTick] = useState(0);

    // ✅ 1 GET al montar y 1 GET tras cada acción. NADA MÁS.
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

    // ✅ RE-RENDER LOCAL cada 60s para mover el contador.
    // ⚠️ NO hace ninguna petición al VPS. Si quieres cero re-renders, borra este bloque.
    useEffect(() => {
        if (!activo || !estado?.sesionAbierta) return;
        const t = setInterval(() => setTick((x) => x + 1), 60_000);
        return () => clearInterval(t);
    }, [activo, estado?.sesionAbierta]);

    // Minutos "en vivo" calculados en el cliente (0 queries)
    const extraMin = useMemo(() => {
        if (!estado?.sesionAbierta || !fetchedAt) return 0;
        return Math.floor((Date.now() - fetchedAt) / 60_000);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [estado, fetchedAt, tick]);

    const run = async (fn: () => Promise<any>, name: string) => {
        if (loading) return;
        setLoading(name);
        try {
            const r = await fn();
            await cargar(); // refresco único tras la acción
            return r;
        } catch (e: any) {
            toast.error(e?.response?.data?.message || "No se pudo completar la acción");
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
        debidasSemana: Math.max(0, CUOTA_SEMANA_MIN - (estado?.minutosSemana ?? 0) - extraMin),
        minutosMes: estado?.minutosMes ?? 0,
        debidasMes: estado?.debidasMes ?? 0,
        extrasMes: estado?.extrasMes ?? 0,
        pausaActiva: estado?.pausaActiva ?? null,
        breakUsado: estado?.breakUsado ?? false,
        almuerzoUsado: estado?.almuerzoUsado ?? false,
        pausaInicio: estado?.pausaInicio ?? null,
        banoUsadoSeg: estado?.banoUsadoSeg ?? 0,
        entrada: () => run(practicanteService.entrada, "entrada"),
        pausa: (tipo?: "break" | "almuerzo" | "bano") =>
            run(() => practicanteService.pausa(tipo), "pausa"),
        reanudar: () => run(practicanteService.entrada, "reanudar"),
        pararHoras: () => run(practicanteService.pararHoras, "parar"),
        finalizarDia: () => run(practicanteService.finalizarDia, "fin"),
    };
}