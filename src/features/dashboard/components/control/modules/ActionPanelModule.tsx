// src/features/dashboard/components/control/modules/ActionPanelModule.tsx
"use client";
import React, { useEffect, useState } from "react";
import {
  LogIn,
  Smile,
  Coffee,
  Utensils,
  LogOut,
  FileText,
  Receipt,
  ReceiptText,
  Clock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ConfirmSalidaModal } from "./ConfirmSalidaModal";
import type { UseAttendanceLogicReturn } from "../hooks/useAttendanceLogic";

interface ActionPanelModuleProps {
  logic: UseAttendanceLogicReturn;
  nowMs?: number;
  isInBano?: boolean;
  banoCountdown?: string;
  banoUsadoHoy?: string;
  banoEnExceso?: boolean;
  activeBano?: any;
  onBanoClick: () => void;
  onReturnBano: () => void;
  onDocsClick: () => void;
  onReceiptsClick: () => void;
  onFacturaClick: () => void;
}

// ─── Helpers locales ───
const toHHMM = (v: any): string => {
  if (!v || v === "--:--") return "--:--";
  const s = String(v);
  const m = s.match(/T(\d{2}):(\d{2})/);
  if (m) {
    const h24 = parseInt(m[1], 10);
    const ampm = h24 >= 12 ? "PM" : "AM";
    const h = h24 % 12 || 12;
    return `${String(h).padStart(2, "0")}:${m[2]} ${ampm}`;
  }
  const m12 = s.match(/(\d{1,2}):(\d{2})\s*(AM|PM)?/i);
  if (m12) {
    let h = parseInt(m12[1], 10);
    const p = (m12[3] || "").toUpperCase();
    if (p === "PM" && h !== 12) h += 12;
    if (p === "AM" && h === 12) h = 0;
    const ampm = h >= 12 ? "PM" : "AM";
    const h12 = h % 12 || 12;
    return `${String(h12).padStart(2, "0")}:${m12[2]} ${ampm}`;
  }
  return "--:--";
};

const parseCountdown = (s?: string): number => {
  if (!s || s === "--:--") return 0;
  const m = String(s).match(/(\d+):(\d+)/);
  return m ? parseInt(m[1], 10) * 60 + parseInt(m[2], 10) : 0;
};

const formatMinutos = (min?: number | null): string => {
  const t = Math.max(0, min ?? 0);
  return `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
};

const horaMasMinutos = (iso: string | null | undefined, mins: number): string => {
  if (!iso) return "--:--";
  const m = String(iso).match(/T(\d{2}):(\d{2})/);
  if (!m) return "--:--";
  const total = parseInt(m[1], 10) * 60 + parseInt(m[2], 10) + mins;
  const h24 = Math.floor(total / 60) % 24;
  const mm = total % 60;
  const ampm = h24 >= 12 ? "PM" : "AM";
  const h = h24 % 12 || 12;
  return `${String(h).padStart(2, "0")}:${String(mm).padStart(2, "0")} ${ampm}`;
};

const ahoraPeruMs = (): number => {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Lima",
    year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false,
  }).formatToParts(new Date());
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "0";
  const h = get("hour") === "24" ? "0" : get("hour");
  return Date.UTC(+get("year"), +get("month") - 1, +get("day"), +h, +get("minute"), +get("second"));
};

const minutosEntreISO = (a?: string | null, b?: string | null): number | null => {
  if (!a || !b) return null;
  const ta = new Date(a).getTime();
  const tb = new Date(b).getTime();
  if (Number.isNaN(ta) || Number.isNaN(tb)) return null;
  return Math.floor((tb - ta) / 60000);
};

const segundosEntreISO = (a?: string | null, b?: string | null): number => {
  if (!a || !b) return 0;
  const ta = new Date(a).getTime();
  const tb = new Date(b).getTime();
  if (Number.isNaN(ta) || Number.isNaN(tb)) return 0;
  return Math.max(0, Math.floor((tb - ta) / 1000));
};

const segundosAbiertos = (
  inicio: string | null | undefined,
  fin: string | null | undefined,
  now: number,
): number => (!inicio || fin ? 0 : Math.max(0, Math.floor((now - new Date(inicio).getTime()) / 1000)));

export function ActionPanelModule({
  logic,
  nowMs = Date.now(),
  isInBano = false,
  banoCountdown = "--:--",
  banoUsadoHoy = "--:--",
  banoEnExceso = false,
  onBanoClick,
  onReturnBano,
  onDocsClick,
  onReceiptsClick,
  onFacturaClick,
}: ActionPanelModuleProps) {
  const {
    shiftState,
    loading,
    handleAction,
    puedeMarcarEntrada,
    puedeMarcarSalida,
    puedeIniciarBreak,
    puedeFinalizarBreak,
    puedeIniciarAlmuerzo,
    puedeFinalizarAlmuerzo,
    registroActual: reg,
    reporteHoy,
    horaHabilitada,
    horarioHoy,
  } = logic;

  // ✅✅ CLAVES POR EMPLEADO (decisiones no compartidas entre usuarios)
  const empId = String((logic as any).user?.id ?? (logic as any).user?.id_empleado ?? "0");
  const fechaKey = new Date(ahoraPeruMs()).toISOString().slice(0, 10);
  const keyExtras = `extras_${fechaKey}_${empId}`;
  const keyBano = `banoextras_${fechaKey}_${empId}`;
  const keyInicioExtras = `inicioextras_${fechaKey}_${empId}`;

  // Estados de modales
  const [confirmSalida, setConfirmSalida] = useState(false);
  const [confirmBreak, setConfirmBreak] = useState(false);
  const [confirmAlmuerzo, setConfirmAlmuerzo] = useState(false);

  // Decisión de extras del día (por empleado)
  const [decisionExtras, setDecisionExtras] = useState<"si" | "no" | null>(() => {
    if (typeof window === "undefined") return null;
    return (localStorage.getItem(keyExtras) as "si" | "no") ?? null;
  });

  // Snapshot de baño al iniciar extras
  const [banoSegAlExtras, setBanoSegAlExtras] = useState<number | null>(() => {
    if (typeof window === "undefined") return null;
    const v = localStorage.getItem(keyBano);
    return v !== null ? Number(v) : null;
  });

  // ✅✅ Instante exacto del SÍ (las extras cuentan desde aquí)
  const [inicioExtrasMs, setInicioExtrasMs] = useState<number | null>(() => {
    if (typeof window === "undefined") return null;
    const v = localStorage.getItem(keyInicioExtras);
    return v !== null ? Number(v) : null;
  });

  const [preguntaOpen, setPreguntaOpen] = useState(false);

  // Límites reales del backend
  const breakLimite = logic.limitesBreakAlmuerzo?.break_min ?? 15;
  const almuerzoLimite = logic.limitesBreakAlmuerzo?.almuerzo_min ?? 40;
  const breakDur = minutosEntreISO(reg?.inicio_break, reg?.fin_break);
  const breakATiempo = breakDur !== null && breakDur <= breakLimite;
  const almuerzoDur = minutosEntreISO(reg?.inicio_almuerzo, reg?.fin_almuerzo);
  const almuerzoATiempo = almuerzoDur !== null && almuerzoDur <= almuerzoLimite;

  const banoActivo = isInBano;
  const banoExcedido =
    banoActivo && banoCountdown !== "--:--" && parseCountdown(banoCountdown) <= 0;
  const enPausa = shiftState === "BREAK" || shiftState === "LUNCH" || banoActivo;

  const sinPausasAlSalir =
    !!reg?.salida &&
    !reg?.inicio_break &&
    !reg?.inicio_almuerzo &&
    parseCountdown(banoUsadoHoy) <= 0;

  const entradaStr = toHHMM(reg?.entrada);
  const breakInicioStr = toHHMM(reg?.inicio_break);
  const breakFinStr = toHHMM(reg?.fin_break);
  const almuerzoInicioStr = toHHMM(reg?.inicio_almuerzo);
  const almuerzoFinStr = toHHMM(reg?.fin_almuerzo);
  const salidaStr = toHHMM(reg?.salida);

  const msDe = (iso: string) => new Date(iso).getTime();

  // Hora de salida programada (corrige el ISO 1970 de la BD)
  const salidaProgMs = (() => {
    const iso = logic.horarioHoy?.hora_salida;
    if (!iso) return null;
    const m = String(iso).match(/T(\d{2}):(\d{2})(?::(\d{2}))?/);
    if (!m) return null;
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: "America/Lima",
      year: "numeric", month: "2-digit", day: "2-digit",
    }).formatToParts(new Date());
    const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "0";
    return Date.UTC(+get("year"), +get("month") - 1, +get("day"), +m[1], +m[2], +(m[3] || 0));
  })();

  const tardeParaEmpezar =
    salidaProgMs !== null && !reg?.entrada && ahoraPeruMs() > salidaProgMs;

  const llegoHoraSalida =
    !!reg?.entrada && !reg?.salida && salidaProgMs !== null && ahoraPeruMs() >= salidaProgMs;

  // ✅ Modal automático al llegar la hora de salida
  useEffect(() => {
    if (llegoHoraSalida && decisionExtras === null && !preguntaOpen) {
      setPreguntaOpen(true);
    }
  }, [llegoHoraSalida, decisionExtras, preguntaOpen]);

  // ✅ Auto-repara snapshot de baño
  useEffect(() => {
    if (decisionExtras === "si" && banoSegAlExtras === null) {
      const seg = parseCountdown(banoUsadoHoy);
      localStorage.setItem(keyBano, String(seg));
      setBanoSegAlExtras(seg);
    }
  }, [decisionExtras, banoSegAlExtras, banoUsadoHoy, keyBano]);

  // ✅✅ 10 min sin responder → salida A LA HORA PROGRAMADA (no cuentan)
  useEffect(() => {
    if (!preguntaOpen) return;
    const t = setTimeout(async () => {
      guardarDecision("no");
      setPreguntaOpen(false);
      await handleAction("salida_auto" as any);
    }, 10 * 60 * 1000);
    return () => clearTimeout(t);
  }, [preguntaOpen]);

  // ✅ Si el cron ya registró salida, cierra el modal
  useEffect(() => {
    if (preguntaOpen && reg?.salida) setPreguntaOpen(false);
  }, [preguntaOpen, reg?.salida]);

  // ✅ Sincroniza el instante del SÍ desde el backend
  useEffect(() => {
    const be = (reg as any)?.inicio_extras;
    if (be && inicioExtrasMs === null) {
      const ms = new Date(be).getTime();
      localStorage.setItem(keyInicioExtras, String(ms));
      setInicioExtrasMs(ms);
    }
  }, [(reg as any)?.inicio_extras, inicioExtrasMs, keyInicioExtras]);

  const guardarDecision = (d: "si" | "no") => {
    localStorage.setItem(keyExtras, d);
    setDecisionExtras(d);
  };

  // HORAS LABORALES: finalizadas en la hora programada
  const horasLab = (): string => {
    if (!reg?.entrada) return "--:--";
    if (reg.salida) {
      return formatMinutos(
        (reporteHoy as any)?.horas_laborales_minutos ??
        Math.floor((msDe(reg.salida) - msDe(reg.entrada)) / 60000),
      );
    }
    const now = ahoraPeruMs();
    const endLab =
      (decisionExtras === "si" || preguntaOpen) && salidaProgMs !== null
        ? Math.min(now, salidaProgMs)
        : now;
    const totalSeg = Math.max(0, Math.floor((endLab - msDe(reg.entrada)) / 1000));
    const banoSegLab =
      decisionExtras === "si"
        ? (banoSegAlExtras ?? parseCountdown(banoUsadoHoy))
        : parseCountdown(banoUsadoHoy);
    const pausasSeg =
      segundosEntreISO(reg?.inicio_break, reg?.fin_break) +
      segundosEntreISO(reg?.inicio_almuerzo, reg?.fin_almuerzo) +
      segundosAbiertos(reg?.inicio_break, reg?.fin_break, now) +
      segundosAbiertos(reg?.inicio_almuerzo, reg?.fin_almuerzo, now) +
      banoSegLab;
    return formatMinutos(Math.floor(Math.max(0, totalSeg - pausasSeg) / 60));
  };

  // ✅✅ HORAS EXTRAS: desde el instante del SÍ (nunca retroactivo)
  const horasExtras = (): string => {
    if (!reg?.entrada) return "--:--";
    if (reg.salida) {
      // ✅ 1) Oficial del reporte
      const oficial = (reporteHoy as any)?.horas_extras_minutos ?? 0;
      if (oficial > 0) return formatMinutos(oficial);
      // ✅ 2) Fallback: salida − instante del SÍ (del registro)
      const ini = (reg as any)?.inicio_extras;
      if (ini) {
        return formatMinutos(
          Math.max(0, Math.floor((msDe(reg.salida) - msDe(ini)) / 60000)),
        );
      }
      // ✅ 3) Fallback local: salida − instante guardado en localStorage
      if (decisionExtras === "si" && inicioExtrasMs !== null) {
        return formatMinutos(
          Math.max(0, Math.floor((msDe(reg.salida) - inicioExtrasMs) / 60000)),
        );
      }
      return formatMinutos(0);
    }
    if (decisionExtras === "si" && inicioExtrasMs !== null) {
      const extraSeg = Math.max(0, ahoraPeruMs() - inicioExtrasMs);
      const banoExtrasSeg = Math.max(
        0,
        parseCountdown(banoUsadoHoy) - (banoSegAlExtras ?? 0),
      );
      return formatMinutos(
        Math.floor(Math.max(0, extraSeg - banoExtrasSeg) / 60000),
      );
    }
    return "00:00";
  };
  
  const timestamps: {
    label: string;
    value: React.ReactNode;
    color: string;
    isActive: boolean;
    sub?: string;
    subClass?: string;
  }[] = [
      { label: "Entrada", value: entradaStr, color: "border-emerald-500/30", isActive: shiftState !== "NOT_STARTED" },
      {
        label: "Break",
        value:
          shiftState === "BREAK" ? (
            <>{breakInicioStr}{" → "}<span className="text-orange-500 dark:text-orange-400">{horaMasMinutos(reg?.inicio_break, breakLimite)}</span></>
          ) : breakFinStr !== "--:--" ? (
            <>{breakInicioStr}{" - "}<span className={breakATiempo ? "text-emerald-600 dark:text-emerald-400" : "text-red-600 dark:text-red-400"}>{breakFinStr}</span></>
          ) : reg?.entrada ? (
            <span className="text-[9px] font-black uppercase tracking-widest bg-slate-100 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-600/40 px-2 py-0.5 rounded-full">Sin uso</span>
          ) : (
            "--:--"
          ),
        color: "border-amber-500/30",
        isActive: shiftState === "BREAK",
      },
      {
        label: "Almuerzo",
        value:
          shiftState === "LUNCH" ? (
            <>{almuerzoInicioStr}{" → "}<span className="text-orange-500 dark:text-orange-400">{horaMasMinutos(reg?.inicio_almuerzo, almuerzoLimite)}</span></>
          ) : almuerzoFinStr !== "--:--" ? (
            <>{almuerzoInicioStr}{" - "}<span className={almuerzoATiempo ? "text-emerald-600 dark:text-emerald-400" : "text-red-600 dark:text-red-400"}>{almuerzoFinStr}</span></>
          ) : reg?.entrada ? (
            <span className="text-[9px] font-black uppercase tracking-widest bg-slate-100 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-600/40 px-2 py-0.5 rounded-full">Sin uso</span>
          ) : (
            "--:--"
          ),
        color: "border-cyan-500/30",
        isActive: shiftState === "LUNCH",
      },
      { label: "Salida", value: salidaStr, color: "border-rose-500/30", isActive: shiftState === "ENDED" },
      {
        label: "Baño",
        value: banoUsadoHoy ?? "--:--",
        color: banoEnExceso ? "border-red-500/60" : "border-purple-500/30",
        isActive: banoActivo,
        sub: banoActivo && banoCountdown !== "--:--" ? `Quedan ${banoCountdown}` : undefined,
      },
      {
        label: "Horas Laborales",
        value: horasLab(),
        color: "border-sky-500/30",
        isActive: shiftState === "WORKING",
        sub:
          decisionExtras === "si"
            ? "✔ Finalizada · extras"
            : preguntaOpen
              ? "✔ Jornada finalizada"
              : shiftState === "BREAK" || shiftState === "LUNCH" || banoActivo
                ? "❚❚ En pausa"
                : shiftState === "WORKING"
                  ? "● En curso"
                  : shiftState === "ENDED"
                    ? sinPausasAlSalir ? "Sin pausas registradas" : "Finalizada"
                    : undefined,
        subClass:
          decisionExtras === "si"
            ? "text-indigo-600 dark:text-indigo-400"
            : preguntaOpen
              ? "text-emerald-600 dark:text-emerald-400"
              : shiftState === "BREAK" || shiftState === "LUNCH" || banoActivo
                ? "text-amber-600 dark:text-amber-400"
                : shiftState === "WORKING"
                  ? "text-emerald-600 dark:text-emerald-400"
                  : sinPausasAlSalir
                    ? "text-amber-600 dark:text-amber-400"
                    : "text-slate-400 dark:text-slate-500",
      },
      {
        label: "Horas Extras",
        value: horasExtras(),
        color: "border-indigo-500/30",
        isActive: decisionExtras === "si" && !reg?.salida,
        sub:
          decisionExtras === "si" && !reg?.salida
            ? banoActivo ? "❚❚ En pausa" : "● Contando"
            : undefined,
        subClass: "text-indigo-600 dark:text-indigo-400",
      },
    ];

  return (
    <>
      {/* PANEL DE BOTONES */}
      <section className="bg-white dark:bg-[#151c2c] border border-slate-200 dark:border-[#243049] rounded-xl p-5 shadow-lg flex flex-col gap-4 text-slate-900 dark:text-white">
        <h3 className="text-xs font-bold uppercase tracking-widest text-sky-600 dark:text-[#00e5ff] flex items-center gap-1.5">
          <LogIn size={14} /> Panel de Acciones de Jornada
        </h3>
        {tardeParaEmpezar && (
          <div className="bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 rounded-lg p-3 text-center">
            <p className="text-xs font-bold text-rose-600 dark:text-rose-400 uppercase tracking-wider">⚠️ Jornada finalizada</p>
            <p className="text-[10px] text-rose-500 dark:text-rose-300 mt-1">Ya pasó tu hora de salida. No puedes marcar asistencia para hoy.</p>
          </div>
        )}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
          <Button
            onClick={() => handleAction("entrada")}
            disabled={!puedeMarcarEntrada || loading === "entrada" || tardeParaEmpezar}
            className={`h-20 font-black uppercase text-[10px] tracking-wider rounded-xl shadow-md transition-all duration-300 hover:scale-105 cursor-pointer flex flex-col justify-center items-center gap-1.5 ${puedeMarcarEntrada
              ? "bg-gradient-to-br from-emerald-500 to-teal-700 hover:from-emerald-400 hover:to-teal-600 text-white shadow-emerald-950/20"
              : "bg-slate-100 dark:bg-[#1f293d] border border-slate-200 dark:border-[#2e3f58] text-slate-400 dark:text-slate-500 cursor-not-allowed"}`}
          >
            <LogIn size={22} className={puedeMarcarEntrada ? "text-white" : "text-slate-300 dark:text-slate-600"} />
            <span>{loading === "entrada" ? "..." : "ENTRADA"}</span>
            {!puedeMarcarEntrada && !reg?.entrada && horarioHoy?.es_laborable === false ? (
              <span className="text-[8px] font-mono tracking-widest text-slate-400 dark:text-slate-500">Día no laborable</span>
            ) : (
              !puedeMarcarEntrada && !reg?.entrada && horaHabilitada && !tardeParaEmpezar && (
                <span className="text-[8px] font-mono tracking-widest text-slate-400 dark:text-slate-500">Desde {horaHabilitada}</span>
              )
            )}
          </Button>

          <Button
            onClick={() => (banoActivo ? onReturnBano() : onBanoClick())}
            disabled={banoActivo ? false : shiftState !== "WORKING" || tardeParaEmpezar}
            className={`h-20 font-black uppercase text-[10px] tracking-wider rounded-xl shadow-md transition-all duration-300 hover:scale-105 cursor-pointer flex flex-col justify-center items-center gap-1.5 ${banoActivo
              ? "bg-gradient-to-br from-green-500 to-emerald-600 hover:from-green-400 hover:to-emerald-500 text-white animate-pulse"
              : shiftState === "WORKING"
                ? "bg-gradient-to-br from-purple-500 to-indigo-700 hover:from-purple-400 hover:to-indigo-600 text-white"
                : "bg-slate-100 dark:bg-[#1f293d] border border-slate-200 dark:border-[#2e3f58] text-slate-400 dark:text-slate-500 cursor-not-allowed"}`}
          >
            <Smile size={22} className={banoActivo || shiftState === "WORKING" ? "text-white" : "text-slate-300 dark:text-slate-600"} />
            <span>{banoActivo ? "RETORNO BAÑO" : "IR AL BAÑO"}</span>
            {banoActivo && banoCountdown !== "--:--" && (
              <span className={`text-[8px] font-mono tracking-widest ${banoExcedido ? "text-red-300 animate-pulse" : "text-emerald-200"}`}>{banoCountdown}</span>
            )}
          </Button>

          <Button
            onClick={() => { if (shiftState === "BREAK") handleAction("fin_break"); else setConfirmBreak(true); }}
            disabled={
              tardeParaEmpezar ||
              (shiftState === "BREAK"
                ? !puedeFinalizarBreak || loading === "fin_break"
                : !puedeIniciarBreak || loading === "inicio_break" || shiftState === "LUNCH" || banoActivo)
            }
            className={`h-20 font-black uppercase text-[10px] tracking-wider rounded-xl shadow-md transition-all duration-300 hover:scale-105 cursor-pointer flex flex-col justify-center items-center gap-1.5 ${shiftState === "BREAK"
              ? "bg-gradient-to-br from-green-500 to-emerald-600 hover:from-green-400 hover:to-emerald-500 text-white animate-pulse"
              : shiftState === "WORKING" && !banoActivo && puedeIniciarBreak
                ? "bg-gradient-to-br from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-white"
                : "bg-slate-100 dark:bg-[#1f293d] border border-slate-200 dark:border-[#2e3f58] text-slate-400 dark:text-slate-500 cursor-not-allowed"}`}
          >
            <Coffee size={22} className={shiftState === "BREAK" || (shiftState === "WORKING" && !banoActivo && puedeIniciarBreak) ? "text-white" : "text-slate-300 dark:text-slate-600"} />
            <span>{shiftState === "BREAK" ? "FIN BREAK" : "INICIAR BREAK"}</span>
          </Button>

          <Button
            onClick={() => { if (shiftState === "LUNCH") handleAction("fin_almuerzo"); else setConfirmAlmuerzo(true); }}
            disabled={
              tardeParaEmpezar ||
              (shiftState === "LUNCH"
                ? !puedeFinalizarAlmuerzo || loading === "fin_almuerzo"
                : !puedeIniciarAlmuerzo || loading === "inicio_almuerzo" || shiftState === "BREAK" || banoActivo)
            }
            className={`h-20 font-black uppercase text-[10px] tracking-wider rounded-xl shadow-md transition-all duration-300 hover:scale-105 cursor-pointer flex flex-col justify-center items-center gap-1.5 ${shiftState === "LUNCH"
              ? "bg-gradient-to-br from-green-500 to-emerald-600 hover:from-green-400 hover:to-emerald-500 text-white animate-pulse"
              : shiftState === "WORKING" && !banoActivo && puedeIniciarAlmuerzo
                ? "bg-gradient-to-br from-cyan-500 to-sky-700 hover:from-cyan-400 hover:to-sky-600 text-white"
                : "bg-slate-100 dark:bg-[#1f293d] border border-slate-200 dark:border-[#2e3f58] text-slate-400 dark:text-slate-500 cursor-not-allowed"}`}
          >
            <Utensils size={22} className={shiftState === "LUNCH" || (shiftState === "WORKING" && !banoActivo && puedeIniciarAlmuerzo) ? "text-white" : "text-slate-300 dark:text-slate-600"} />
            <span>{shiftState === "LUNCH" ? "FIN ALMUERZO" : "INICIAR ALMUERZO"}</span>
          </Button>

          <Button
            onClick={() => setConfirmSalida(true)}
            disabled={!puedeMarcarSalida || loading === "salida" || enPausa || tardeParaEmpezar}
            className={`h-20 font-black uppercase text-[10px] tracking-wider rounded-xl shadow-md transition-all duration-300 hover:scale-105 cursor-pointer flex flex-col justify-center items-center gap-1.5 ${puedeMarcarSalida && !enPausa
              ? "bg-gradient-to-br from-rose-500 to-red-700 hover:from-rose-400 hover:to-red-600 text-white shadow-rose-950/20"
              : shiftState === "ENDED"
                ? "bg-gradient-to-br from-rose-500 to-red-700 opacity-60 text-white cursor-not-allowed"
                : "bg-slate-100 dark:bg-[#1f293d] border border-slate-200 dark:border-[#2e3f58] text-slate-400 dark:text-slate-500 cursor-not-allowed"}`}
          >
            <LogOut size={22} className={puedeMarcarSalida && !enPausa ? "text-white" : "text-slate-300 dark:text-slate-600"} />
            <span>SALIDA</span>
          </Button>

          <Button onClick={onDocsClick} className="h-20 w-full font-black uppercase text-[10px] tracking-wider rounded-xl shadow-md bg-linear-to-br from-blue-600 to-indigo-800 hover:from-blue-500 hover:to-indigo-700 text-white transition-all duration-300 hover:scale-105 flex flex-col justify-center items-center gap-1.5 cursor-pointer border border-blue-500/20">
            <FileText size={22} className="text-white" />
            <span>DOCUMENTOS</span>
          </Button>

          <Button onClick={onReceiptsClick} className="h-20 w-full font-black uppercase text-[10px] tracking-wider rounded-xl shadow-md bg-linear-to-br from-fuchsia-600 to-purple-800 hover:from-fuchsia-500 hover:to-purple-700 text-white transition-all duration-300 hover:scale-105 flex flex-col justify-center items-center gap-1.5 cursor-pointer border border-fuchsia-500/20">
            <Receipt size={22} className="text-white" />
            <span>REC. HONORARIOS</span>
          </Button>

          <Button onClick={onFacturaClick} className="h-20 w-full font-black uppercase text-[10px] tracking-wider rounded-xl shadow-md bg-linear-to-br from-sky-500 to-cyan-700 hover:from-sky-400 hover:to-cyan-600 text-white transition-all duration-300 hover:scale-105 flex flex-col justify-center items-center gap-1.5 cursor-pointer border border-sky-500/20">
            <ReceiptText size={22} className="text-white" />
            <span>VER FACTURA</span>
          </Button>
        </div>
      </section>

      {/* HISTORIAL DE TIMESTAMPS */}
      <section className="bg-white dark:bg-[#151c2c] border border-slate-200 dark:border-[#243049] rounded-xl p-5 shadow-lg text-slate-900 dark:text-white">
        <h3 className="text-xs font-bold uppercase tracking-widest text-sky-600 dark:text-[#00e5ff] flex items-center gap-1.5">
          <Clock size={14} /> Historial de Timestamps del día de hoy
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3 mt-4">
          {timestamps.map((t, idx) => (
            <div key={idx} className={`bg-slate-50 dark:bg-[#0b0f19] border-t-4 ${t.color} rounded-lg p-3 text-center ${t.isActive ? "ring-1 ring-sky-400/40" : ""}`}>
              <p className="text-[9px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-500">{t.label}</p>
              <p className={`mt-1 text-xs font-bold font-mono tabular-nums ${t.label === "Baño" && banoEnExceso ? "text-red-600 dark:text-red-400" : "text-slate-800 dark:text-white"}`}>{t.value}</p>
              {t.sub && (
                <p className={`mt-0.5 text-[9px] font-bold font-mono tabular-nums ${t.subClass ?? "text-purple-500 dark:text-purple-300"}`}>{t.sub}</p>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* MODALES */}
      <ConfirmSalidaModal
        open={confirmSalida}
        onOpenChange={setConfirmSalida}
        loading={loading === "salida"}
        onConfirm={async () => { setConfirmSalida(false); await handleAction("salida"); }}
      />
      <ConfirmSalidaModal
        open={confirmBreak}
        onOpenChange={setConfirmBreak}
        tone="break"
        limiteMin={breakLimite}
        loading={loading === "inicio_break"}
        onConfirm={async () => { setConfirmBreak(false); await handleAction("inicio_break"); }}
      />
      <ConfirmSalidaModal
        open={confirmAlmuerzo}
        onOpenChange={setConfirmAlmuerzo}
        tone="almuerzo"
        limiteMin={almuerzoLimite}
        loading={loading === "inicio_almuerzo"}
        onConfirm={async () => { setConfirmAlmuerzo(false); await handleAction("inicio_almuerzo"); }}
      />
      <ConfirmSalidaModal
        open={preguntaOpen}
        onOpenChange={() => undefined}
        tone="extras"
        textoCancelar="No, registrar salida ahora"
        onCancelar={async () => {
          guardarDecision("no");
          setPreguntaOpen(false);
          await handleAction("salida");
        }}
        onConfirm={async () => {
          const now = ahoraPeruMs();
          if (banoSegAlExtras === null) {
            const seg = parseCountdown(banoUsadoHoy);
            localStorage.setItem(keyBano, String(seg));
            setBanoSegAlExtras(seg);
          }
          if (inicioExtrasMs === null) {
            localStorage.setItem(keyInicioExtras, String(now));
            setInicioExtrasMs(now);
          }
          guardarDecision("si");
          setPreguntaOpen(false);
          await handleAction("decision_extras" as any);
        }}
      />
    </>
  );
}