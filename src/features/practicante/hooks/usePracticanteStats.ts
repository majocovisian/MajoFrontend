"use client";
import { useCallback, useEffect, useState } from "react";
import { practicanteService } from "../services/practicanteService";

export interface StatsPracticante {
    periodo: string;
    cards: {
        asistencias: number; faltas: number; horasLaboradasMin: number; ausencias?: number;
        horasDebidasMin: number; justificaciones: number; excesoBanoMin: number; horasDeMasMin: number;
    };
    calendario: { fecha: string; estado: string; minutos: number }[];
}

export function usePracticanteStats(activo: boolean) {
    const [stats, setStats] = useState<StatsPracticante | null>(null);
    const [loading, setLoading] = useState(false);
    const [periodo, setPeriodo] = useState<string>(() => {
        const d = new Date();
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    });

    // ✅ 1 GET al montar y al cambiar de mes. CERO polling.
    const cargar = useCallback(async (p: string) => {
        setLoading(true);
        try {
            setStats(await practicanteService.estadisticas(p));
        } catch (e) {
            console.error("practicante/estadisticas:", e);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { if (activo) cargar(periodo); }, [activo, periodo, cargar]);

    const cambiarMes = (delta: number) =>
        setPeriodo((prev) => {
            const [a, m] = prev.split("-").map(Number);
            const d = new Date(Date.UTC(a, m - 1 + delta, 1));
            return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
        });

    return { stats, periodo, loading, cambiarMes };
}