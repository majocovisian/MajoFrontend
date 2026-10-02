// src/features/asistencia/hooks/useAsistenciaReporte.ts
"use client";
import { useState, useEffect, useCallback, useMemo } from "react";
import { estadisticasService } from "@/features/estadisticas/services/estadisticasService";
import {
  getSocketAsistencia,
  getSocketEstadisticas,
  getSocketBanos,
} from "@/lib/socket";

export type ModoReporte = "recientes" | "todos";
export type FiltroEstado = "todos" | "puntual" | "tardanza" | "ausente";
export type TipoUsuario = "empleado" | "practicante";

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
  cargo?: string;
  area?: string;

  estado:
  | "puntual"
  | "tardanza"
  | "ausente"
  | "sin_marcar"
  | "justificado"
  | "no_laborable"
  | "ASISTIÓ"
  | "EN CURSO"
  | "AUSENCIA";
  tipoUsuario?: TipoUsuario;

  horaEntrada: string | null;
  inicioBreak: string | null;
  finBreak: string | null;
  inicioAlmuerzo: string | null;
  finAlmuerzo: string | null;
  horaSalida: string | null;
  registroId: string | null;
  foto?: string | null;

  minutosTardanza?: number;
  breakExcedido?: boolean;
  almuerzoExcedido?: boolean;
  banoLimiteMin?: number;
  banoUsadoMin?: number;
  banoActivo?: boolean;
  banoActivoSeg?: number;

  tiempoBanoMin?: number;
  minutosTrabajados?: number;
}

export interface EmpleadoOption {
  id: string;
  nombre: string;
}

/** Devuelve hoy en Lima como YYYY-MM-DD */
function todayPeru(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Lima" }).format(
    new Date()
  );
}

/** Formatea YYYY-MM-DD a texto legible en español */
function formatLabel(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("es-PE", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

/** Suma días (puede ser negativo) a una fecha YYYY-MM-DD */
function addDays(iso: string, delta: number): string {
  const [y, m, d] = iso.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d + delta));
  return new Intl.DateTimeFormat("en-CA", { timeZone: "UTC" }).format(date);
}

export function useAsistenciaReporte(
  role: string | undefined,
  userId: string | number | bigint | undefined,
  tipoUsuario: TipoUsuario = "empleado"
) {
  const [registros, setRegistros] = useState<RegistroAsistencia[]>([]);
  const [empleados, setEmpleados] = useState<EmpleadoOption[]>([]);
  const [kpis, setKpis] = useState<AsistenciaKpis | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [modo, setModo] = useState<ModoReporte>("recientes");
  const [loading, setLoading] = useState(true);
  const [fechaReporte, setFechaReporte] = useState("");

  const [selectedFechaISO, setSelectedFechaISO] = useState<string>(todayPeru);

  const [tick, setTick] = useState(0);

  const todayISO = useMemo(() => todayPeru(), []);
  const isToday = selectedFechaISO === todayISO;

  /** Límite mínimo: 1 mes atrás (30 días) desde hoy */
  const minFechaISO = useMemo(() => addDays(todayISO, -30), [todayISO]);

  const selectedDate = useMemo(
    () => formatLabel(selectedFechaISO),
    [selectedFechaISO]
  );

  const canGoBack = selectedFechaISO > minFechaISO;
  const canGoForward = !isToday;

  const goToPrevDay = useCallback(() => {
    if (canGoBack) setSelectedFechaISO((d) => addDays(d, -1));
  }, [canGoBack]);

  const goToNextDay = useCallback(() => {
    if (canGoForward) setSelectedFechaISO((d) => addDays(d, 1));
  }, [canGoForward]);

  const cargar = useCallback(
    async (silent = false) => {
      if (!silent) setLoading(true);
      try {
        const rawData = await estadisticasService.getReporteDia(
          modo,
          searchTerm,
          tipoUsuario,
          isToday ? undefined : selectedFechaISO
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
    [modo, searchTerm, tipoUsuario, selectedFechaISO, isToday]
  );

  useEffect(() => {
    const t = setTimeout(() => cargar(), searchTerm ? 300 : 0);
    return () => clearTimeout(t);
  }, [cargar, searchTerm]);

  useEffect(() => {
    if (tipoUsuario !== "empleado" || !isToday) return;
    const iv = setInterval(() => setTick((t) => t + 1), 1000);
    return () => clearInterval(iv);
  }, [tipoUsuario, isToday]);

  useEffect(() => {
    if (!isToday) return;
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
  }, [cargar, isToday]);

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
    selectedFechaISO,
    setSelectedFechaISO,
    isToday,
    canGoBack,
    canGoForward,
    goToPrevDay,
    goToNextDay,
    minFechaISO,
    loading,
    modo,
    setModoReporte,
    fechaReporte,
    tick,
    recargar: () => cargar(),
  };
}
