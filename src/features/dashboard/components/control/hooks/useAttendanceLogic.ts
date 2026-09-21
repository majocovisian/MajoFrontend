"use client";
import { useState, useMemo, useEffect, useCallback } from "react";
import { toast } from "sonner";
import { useAsistencia } from "@/features/asistencia/hooks/useAsistencia";
import { asistenciaService } from "@/features/asistencia/services/asistenciaService";
import { estadisticasService } from "@/features/estadisticas/services/estadisticasService";
import { getSocketAsistencia, getSocketEstadisticas } from "@/lib/socket";
import { useLayoutSession } from "@/features/layout/hooks/useLayoutSession";
import type {
  HorarioRegistro,
  ReporteDiario,
  ShiftState,
  TipoMarca,
  EstadisticasMensuales,
  DiaCalendario,
} from "@/types/asistencia.types";
import type { CalendarDayData } from "@/types/estadisticas.types";
import type { BanoTurno, BanoDiario } from "@/types/bano.types";

export interface UseAttendanceLogicReturn {
  user: any;
  empData: {
    nombre: string;
    registroHoy: HorarioRegistro | null;
    reporteHoy: ReporteDiario | null;
    calendario: DiaCalendario[];
  };
  socketStatus: "conectado" | "desconectado";
  selectedEmployee: string;
  shiftState: ShiftState;
  loading: TipoMarca | null;
  handleAction: (tipo: TipoMarca) => Promise<void>;
  puedeMarcarEntrada: boolean;
  horarioHoy: { es_laborable: boolean; hora_entrada: string | null; hora_salida: string | null } | null;
  ventanaEntradaOk: boolean;
  horaHabilitada: string | null;
  limitesBreakAlmuerzo: {
    break_min: number;
    almuerzo_min: number;
    ventana_entrada_min: number;
  } | null;
  puedeMarcarSalida: boolean;
  puedeIniciarBreak: boolean;
  puedeFinalizarBreak: boolean;
  puedeIniciarAlmuerzo: boolean;
  puedeFinalizarAlmuerzo: boolean;
  registroActual: HorarioRegistro | null;
  reporteHoy: ReporteDiario | null;
  turnoBanoActivo: BanoTurno | null;
  banoDiario: BanoDiario | null;
  timeFilter: string;
  userRole: string;
  displayedMes: string;
  displayedAnio: string;
  viewingPrevMonth: boolean;
  setViewingPrevMonth: (v: boolean | ((prev: boolean) => boolean)) => void;
  monthLabel: string;
  daysInMonth: number;
  firstWeekday: number;
  dia: string | null;
  estadisticasMensuales: EstadisticasMensuales | null;
  calendarioSemanal: DiaCalendario[] | null;
  calendarioMes: CalendarDayData[] | null;
}

const MESES_LABELS = [
  "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
  "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre",
];

const colorPorEstado: Record<string, DiaCalendario["color"]> = {
  puntual: "verde",
  tardanza: "amarillo",
  falta: "rojo",
  justificado: "morado",
  pendiente: "azul_claro",
  feriado: "rojo",
  no_laborable: "gris",
  libre: "gris",
};

export function useAttendanceLogic(): UseAttendanceLogicReturn {
  const { user, role } = useLayoutSession();
  const userId = user?.id != null ? String(user.id) : null;

  const [loading, setLoading] = useState<TipoMarca | null>(null);
  const [socketStatus, setSocketStatus] = useState<"conectado" | "desconectado">("desconectado");
  const [viewingPrevMonth, setViewingPrevMonth] = useState(false);
  const [estadisticasMensuales, setEstadisticasMensuales] = useState<EstadisticasMensuales | null>(null);
  const [calendarioSemanal, setCalendarioSemanal] = useState<DiaCalendario[] | null>(null);
  const [calendarioMes, setCalendarioMes] = useState<CalendarDayData[] | null>(null);
  const [dia, setDia] = useState<string | null>(null);

  const [tick, setTick] = useState(0);
  useEffect(() => {
    const iv = setInterval(() => setTick((t) => t + 1), 30000);
    return () => clearInterval(iv);
  }, []);

  const {
    registro: registroActual,
    reporte: reporteHoy,
    turnoBanoActivo,
    banoDiario,
    horarioHoy,
    limites,
    marcarTiempo,
  } = useAsistencia(userId ?? undefined);

  const now = new Date();
  const displayedMes = viewingPrevMonth
    ? String(now.getMonth() === 0 ? 12 : now.getMonth()).padStart(2, "0")
    : String(now.getMonth() + 1).padStart(2, "0");
  const displayedAnio = viewingPrevMonth
    ? String(now.getMonth() === 0 ? now.getFullYear() - 1 : now.getFullYear())
    : String(now.getFullYear());

  useEffect(() => {
    const socket = getSocketAsistencia();
    if (!socket) return;
    const onConnect = () => setSocketStatus("conectado");
    const onDisconnect = () => setSocketStatus("desconectado");
    if (socket.connected) setSocketStatus("conectado");
    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
    };
  }, []);

  const cargarMensual = useCallback(async () => {
    if (!userId) return;
    const mesStr = `${displayedAnio}-${displayedMes}`;
    let stats: EstadisticasMensuales | null = null;
    let cal: DiaCalendario[] | null = null;
    let mesCompleto: CalendarDayData[] | null = null;

    try {
      const res = await estadisticasService.getResumen({
        empleadoId: userId,
        mes: displayedMes,
        anio: displayedAnio,
      });
      const k = res?.kpis;
      if (k) {
        stats = {
          mes: mesStr,
          asistencia_total: k.asistencias,
          puntuales: k.puntual,
          tardanzas: k.tardanza,
          faltas: k.falta,
          horas_laborales_minutos: k.tiempoLaborableMinutos ?? 0,
          horas_extras_minutos: k.tiempoExtrasMinutos ?? 0,
          exceso_bano_minutos: k.tiempoBanoMinutos ?? 0,
          tardanza_minutos: k.tiempoTardanzaMinutos ?? 0,
        };
      }
      if (Array.isArray(res?.data)) {
        mesCompleto = res.data;
        cal = res.data.map((d) => ({
          fecha: `${displayedAnio}-${displayedMes}-${String(d.dia).padStart(2, "0")}T12:00:00Z`,
          estado: d.estado as DiaCalendario["estado"],
          color: colorPorEstado[d.estado] ?? "gris",
        }));
      }
    } catch {

    }

    if (!stats) {
      if (cal && cal.length) {
        const puntuales = cal.filter((d) => d.estado === "puntual").length;
        const tardanzas = cal.filter((d) => d.estado === "tardanza").length;
        const faltas = cal.filter((d) => d.estado === "falta").length;
        stats = {
          mes: mesStr,
          asistencia_total: puntuales + tardanzas,
          puntuales,
          tardanzas,
          faltas,
          horas_laborales_minutos: 0,
          horas_extras_minutos: 0,
          exceso_bano_minutos: 0,
          tardanza_minutos: 0,
        };
      }
    }

    if (!cal) {
      try {
        cal = await asistenciaService.obtenerCalendarioSemanal(
          userId,
          `${displayedAnio}-${displayedMes}-01`,
        );
      } catch (err) {
        console.error("Error cargando calendario semanal:", err);
      }
    }

    setEstadisticasMensuales(stats);
    setCalendarioSemanal(cal);
    setCalendarioMes(mesCompleto);
  }, [userId, displayedMes, displayedAnio]);

  useEffect(() => {
    cargarMensual();
  }, [cargarMensual]);

  useEffect(() => {
    const sAsis = getSocketAsistencia();
    const sEst = getSocketEstadisticas();
    const mio = (idEv: any) => String(idEv ?? "") === String(userId);

    const onAsis = (data: any) => {
      if (mio(data?.id_empleado ?? data?.registro?.id_empleado)) {
        cargarMensual();
        setTick((t) => t + 1);
      }
    };
    const onEst = ({ payload }: any) => {
      if (mio(payload?.id_empleado)) {
        cargarMensual();
        setTick((t) => t + 1);
      }
    };

    sAsis?.on("asistencia:registro_actualizado", onAsis);
    sAsis?.on("asistencia:cambio", onAsis);
    sEst?.on("estadisticas:registro", onEst);
    return () => {
      sAsis?.off("asistencia:registro_actualizado", onAsis);
      sAsis?.off("asistencia:cambio", onAsis);
      sEst?.off("estadisticas:registro", onEst);
    };
  }, [userId, cargarMensual]);

  const shiftState: ShiftState = useMemo(() => {
    if (!registroActual?.entrada) return "NOT_STARTED";
    if (registroActual.salida) return "ENDED";
    if (registroActual.inicio_almuerzo && !registroActual.fin_almuerzo) return "LUNCH";
    if (registroActual.inicio_break && !registroActual.fin_break) return "BREAK";
    return "WORKING";
  }, [registroActual]);

  const handleAction = useCallback(
    async (tipo: TipoMarca) => {
      setLoading(tipo);
      try {
        await marcarTiempo(tipo);
        await cargarMensual();
      } catch (error: any) {
        console.error("Error al marcar tiempo:", error.message);
        toast.error(error?.message || "Error al marcar tiempo");
      } finally {
        setLoading(null);
      }
    },
    [marcarTiempo, cargarMensual],
  );

  // Ventana de 5 minutos (se reevalúa con cada tick)
  const { ventanaEntradaOk, horaHabilitada } = useMemo(() => {
    if (!horarioHoy?.hora_entrada)
      return { ventanaEntradaOk: true, horaHabilitada: null as string | null };
    const m = String(horarioHoy.hora_entrada).match(/T(\d{2}):(\d{2})/);
    if (!m)
      return { ventanaEntradaOk: true, horaHabilitada: null as string | null };
    const minsEntrada = parseInt(m[1], 10) * 60 + parseInt(m[2], 10);
    const ventana = limites?.ventana_entrada_min ?? 10;
    const desde = Math.max(0, minsEntrada - ventana);
    const ahora = new Date();
    const minsAhora = ahora.getHours() * 60 + ahora.getMinutes();
    const p2 = (n: number) => String(n).padStart(2, "0");
    return {
      ventanaEntradaOk: minsAhora >= desde,
      horaHabilitada: `${p2(Math.floor(desde / 60))}:${p2(desde % 60)}`,
    };
  }, [horarioHoy, tick, limites]);

  useEffect(() => {
    if (ventanaEntradaOk || !horaHabilitada || registroActual?.entrada) return;
    const [h, m] = horaHabilitada.split(":").map((n) => parseInt(n, 10));
    const target = new Date();
    target.setHours(h, m, 0, 0);
    const delay = target.getTime() - Date.now();
    if (delay <= 0) {
      setTick((t) => t + 1);
      return;
    }
    const to = setTimeout(() => setTick((t) => t + 1), delay + 250);
    return () => clearTimeout(to);
  }, [ventanaEntradaOk, horaHabilitada, registroActual?.entrada]);

  const puedeMarcarEntrada =
    !registroActual?.entrada && ventanaEntradaOk && horarioHoy?.es_laborable !== false;
  const puedeMarcarSalida = !!registroActual?.entrada && !registroActual?.salida;
  const puedeIniciarBreak =
    !!registroActual?.entrada && !registroActual?.salida && !registroActual.inicio_break;
  const puedeFinalizarBreak =
    !!registroActual?.inicio_break && !registroActual?.fin_break && !registroActual?.salida;
  const puedeIniciarAlmuerzo =
    !!registroActual?.entrada && !registroActual?.salida && !registroActual.inicio_almuerzo;
  const puedeFinalizarAlmuerzo =
    !!registroActual?.inicio_almuerzo && !registroActual?.fin_almuerzo && !registroActual?.salida;

  const daysInMonth = useMemo(() => {
    const mes = parseInt(displayedMes, 10);
    const anio = parseInt(displayedAnio, 10);
    return new Date(anio, mes, 0).getDate();
  }, [displayedMes, displayedAnio]);

  const firstWeekday = useMemo(() => {
    const mes = parseInt(displayedMes, 10);
    const anio = parseInt(displayedAnio, 10);
    return new Date(anio, mes - 1, 1).getDay();
  }, [displayedMes, displayedAnio]);

  const monthLabel = MESES_LABELS[parseInt(displayedMes, 10) - 1] || "";

  return {
    user,
    empData: {
      nombre: user?.name || "Empleado",
      registroHoy: registroActual,
      reporteHoy: reporteHoy ?? null,
      calendario: calendarioSemanal || [],
    },
    socketStatus,
    selectedEmployee: user?.name || "",
    shiftState,
    loading,
    handleAction,
    puedeMarcarEntrada,
    horarioHoy,
    ventanaEntradaOk,
    horaHabilitada,
    limitesBreakAlmuerzo: limites ?? null,
    puedeMarcarSalida,
    puedeIniciarBreak,
    puedeFinalizarBreak,
    puedeIniciarAlmuerzo,
    puedeFinalizarAlmuerzo,
    registroActual,
    reporteHoy: reporteHoy ?? null,
    turnoBanoActivo,
    banoDiario,
    timeFilter: "mensual",
    userRole: role || "empleado",
    displayedMes,
    displayedAnio,
    viewingPrevMonth,
    setViewingPrevMonth,
    monthLabel,
    daysInMonth,
    firstWeekday,
    dia,
    estadisticasMensuales,
    calendarioSemanal,
    calendarioMes,
  };
}