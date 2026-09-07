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
export type TipoUsuario = "empleado" | "practicante"; // ✅ NUEVO

export interface AsistenciaKpis {
  totalEmpleados: number;
  asistieron: number;
  puntuales: number;
  tardanzas: number;
  ausentes: number;
}

// ✅ Interfaz extendida para soportar ambos modelos
export interface RegistroAsistencia {
  id: string;
  empleadoNombre: string;
  cargo?: string;
  area?: string;

  // Estados unificados
  estado:
    | "puntual"
    | "tardanza"
    | "ausente"
    | "sin_marcar"
    | "ASISTIÓ"
    | "EN CURSO"
    | "AUSENCIA";
  tipoUsuario?: TipoUsuario; // ✅ Para diferenciar en UI

  // Campos comunes
  horaEntrada: string | null;
  inicioBreak: string | null;
  finBreak: string | null;
  inicioAlmuerzo: string | null;
  finAlmuerzo: string | null;
  horaSalida: string | null;
  registroId: string | null;
  foto?: string | null; // ✅ Para avatar en PracticantesTable

  // Campos específicos Empleados
  minutosTardanza?: number;
  banoLimiteMin?: number;
  banoUsadoMin?: number;
  banoActivo?: boolean;
  banoActivoSeg?: number;

  // Campos específicos Practicantes
  tiempoBanoMin?: number; // ✅ Tiempo acumulado (no restante)
  minutosTrabajados?: number; // ✅ Total trabajado hoy
}

export interface EmpleadoOption {
  id: string;
  nombre: string;
}

export function useAsistenciaReporte(
  role: string | undefined,
  userId: string | number | bigint | undefined,
  tipoUsuario: TipoUsuario = "empleado", // ✅ Nuevo parámetro opcional
) {
  const [registros, setRegistros] = useState<RegistroAsistencia[]>([]);
  const [empleados, setEmpleados] = useState<EmpleadoOption[]>([]);
  const [kpis, setKpis] = useState<AsistenciaKpis | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [modo, setModo] = useState<ModoReporte>("recientes");
  const [loading, setLoading] = useState(true);
  const [fechaReporte, setFechaReporte] = useState("");

  // Solo activo para empleados (practicantes no necesitan tick)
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
        // ✅ Pasa el tipo de usuario al servicio para query correcta
        const rawData = await estadisticasService.getReporteDia(
          modo,
          searchTerm,
          tipoUsuario,
        );

        const data = rawData as {
          registros?: RegistroAsistencia[];
          empleados?: EmpleadoOption[];
          kpis?: AsistenciaKpis;
          fecha?: string;
        };

        setRegistros(data.registros ?? []);
        setEmpleados(data.empleados ?? []);
        setKpis(data.kpis ?? null);
        setFechaReporte(data.fecha ?? "");
        setTick(0);
      } catch (err) {
        console.error(`Error cargando reporte ${tipoUsuario}:`, err);
      } finally {
        setLoading(false);
      }
    },
    [modo, searchTerm, tipoUsuario],
  );

  // Carga inicial + debounce
  useEffect(() => {
    const t = setTimeout(() => cargar(), searchTerm ? 300 : 0);
    return () => clearTimeout(t);
  }, [cargar, searchTerm]);

  // ✅ Tick solo para empleados
  useEffect(() => {
    if (tipoUsuario !== "empleado") return;
    const iv = setInterval(() => setTick((t) => t + 1), 1000);
    return () => clearInterval(iv);
  }, [tipoUsuario]);

  // Sockets (funcionan para ambos tipos si el backend emite eventos unificados)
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
