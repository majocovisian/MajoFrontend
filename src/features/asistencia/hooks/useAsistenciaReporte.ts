"use client";
import { useState, useEffect, useCallback, useMemo } from "react";
import { estadisticasService } from "@/features/estadisticas/services/estadisticasService";
import {
  getSocketAsistencia,
  getSocketEstadisticas,
  getSocketBanos,
} from "@/lib/socket";
import type { AsistenciaKpis, EmpleadoOption, ModoReporte, RegistroAsistencia, TipoUsuario } from "@/types/asistencia.types";

function todayPeru(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Lima" }).format(
    new Date()
  );
}

function addDays(iso: string, delta: number): string {
  const [y, m, d] = iso.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d + delta));
  return new Intl.DateTimeFormat("en-CA", { timeZone: "UTC" }).format(date);
}

export function useAsistenciaReporte(tipoUsuario: TipoUsuario = "empleado") {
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

  const minFechaISO = useMemo(() => addDays(todayISO, -30), [todayISO]);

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
