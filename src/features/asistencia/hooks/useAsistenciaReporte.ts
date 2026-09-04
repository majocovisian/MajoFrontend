// src/features/asistencia/hooks/useAsistenciaReporte.ts
"use client";
import { useState, useEffect, useCallback } from "react";
import { estadisticasService } from "@/features/estadisticas/services/estadisticasService";
import {
  getSocketAsistencia,
  getSocketEstadisticas,
  getSocketBanos,
} from "@/lib/socket";

export type ModoReporte = "recientes" | "todos";

export interface AsistenciaKpis {
  totalEmpleados: number;
  asistieron: number;
  puntuales: number;
  tardanzas: number;
  ausentes: number;
}

export interface RegistroAsistencia {
  id: string;
  empleadoNombre: string;
  cargo: string;
  area: string;
  estado: "puntual" | "tardanza" | "ausente" | "sin_marcar";
  horaEntrada: string | null;
  inicioBreak: string | null;
  finBreak: string | null;
  inicioAlmuerzo: string | null;
  finAlmuerzo: string | null;
  horaSalida: string | null;
  minutosTardanza: number;
  registroId: string | null;
  banoLimiteMin: number;
  banoUsadoMin: number;
  banoActivo: boolean;
  banoActivoSeg: number;
}

export interface EmpleadoOption {
  id: string;
  nombre: string;
}

export function useAsistenciaReporte(
  role: string | undefined,
  userId: string | number | bigint | undefined,
) {
  const [registros, setRegistros] = useState<RegistroAsistencia[]>([]);
  const [empleados, setEmpleados] = useState<EmpleadoOption[]>([]);
  const [kpis, setKpis] = useState<AsistenciaKpis | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [modo, setModo] = useState<ModoReporte>("recientes");
  const [loading, setLoading] = useState(true);
  const [fechaReporte, setFechaReporte] = useState("");
  // Segundos desde el último fetch: hace que el countdown de baño baje en vivo
  const [tick, setTick] = useState(0);

  const today = new Date();
  const selectedDate = today.toLocaleDateString("es-PE", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const cargar = useCallback(
    async (silent = false) => {
      if (!silent) setLoading(true);
      try {
        const rawData = await estadisticasService.getReporteDia(modo, searchTerm);
        const data = rawData as {
          registros?: RegistroAsistencia[];
          empleados?: EmpleadoOption[];
          kpis?: {
            total: number;
            asistieron: number;
            puntuales: number;
            tardanzas: number;
            ausentes: number;
          };
          fecha?: string;
        };

        setRegistros(data.registros ?? []);
        setEmpleados(data.empleados ?? []);
        setKpis({
          totalEmpleados: data.kpis?.total ?? 0,
          asistieron: data.kpis?.asistieron ?? 0,
          puntuales: data.kpis?.puntuales ?? 0,
          tardanzas: data.kpis?.tardanzas ?? 0,
          ausentes: data.kpis?.ausentes ?? 0,
        });
        setFechaReporte(data.fecha ?? "");
        setTick(0);
      } catch (err) {
        console.error("Error cargando reporte diario:", err);
      } finally {
        setLoading(false);
      }
    },
    [modo, searchTerm],
  );

  // Carga inicial + debounce al escribir / cambiar modo
  useEffect(() => {
    const t = setTimeout(() => cargar(), searchTerm ? 300 : 0);
    return () => clearTimeout(t);
  }, [cargar, searchTerm]);

  // Tick de 1s para el countdown de baño en vivo
  useEffect(() => {
    const iv = setInterval(() => setTick((t) => t + 1), 1000);
    return () => clearInterval(iv);
  }, []);
  
  useEffect(() => {
    const sAsis = getSocketAsistencia();
    const sEst = getSocketEstadisticas();
    const sBanos = getSocketBanos(); 

    const onCambio = () => cargar(true);

    sAsis?.on("asistencia:cambio", onCambio);
    sEst?.on("estadistica:actualizada", onCambio); 
    sEst?.on("estadistica:eliminada", onCambio);
    sBanos?.on("bano:actualizado", onCambio);      

    return () => {
      sAsis?.off("asistencia:cambio", onCambio);
      sEst?.off("estadistica:actualizada", onCambio);
      sEst?.off("estadistica:eliminada", onCambio);
      sBanos?.off("bano:actualizado", onCambio);
    };
  }, [cargar]);

  const clearSearch = useCallback(() => setSearchTerm(""), []);
  const setModoReporte = useCallback((m: ModoReporte) => setModo(m), []);

  return {
    registros,
    empleados,
    kpis,
    searchTerm,
    setSearchTerm,
    clearSearch,
    selectedDate,
    loading,
    modo,
    setModoReporte,
    fechaReporte,
    tick,
    recargar: () => cargar(),
  };
}