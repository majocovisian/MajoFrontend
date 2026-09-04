// src/features/dashboard/components/control/modules/ActionPanelModule.tsx
"use client";
import React, { useState } from "react";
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

// ─── Helpers locales (ISO → HH:MM AM/PM) ───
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

// ✅ Suma minutos a una hora ISO sin tocar zonas horarias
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

// ✅ "Ahora" en la MISMA base que los ISO del backend (hora Perú como UTC)
const ahoraPeruMs = (): number => {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Lima",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).formatToParts(new Date());
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "0";
  const h = get("hour") === "24" ? "0" : get("hour");
  return Date.UTC(
    parseInt(get("year"), 10),
    parseInt(get("month"), 10) - 1,
    parseInt(get("day"), 10),
    parseInt(h, 10),
    parseInt(get("minute"), 10),
    parseInt(get("second"), 10),
  );
};

// ✅ Minutos entre dos ISO (independiente de zona horaria)
const minutosEntreISO = (a?: string | null, b?: string | null): number | null => {
  if (!a || !b) return null;
  const ta = new Date(a).getTime();
  const tb = new Date(b).getTime();
  if (Number.isNaN(ta) || Number.isNaN(tb)) return null;
  return Math.floor((tb - ta) / 60000);
};

// ✅✅ NUEVO: segundos entre dos ISO (pausas cerradas)
const segundosEntreISO = (a?: string | null, b?: string | null): number => {
  if (!a || !b) return 0;
  const ta = new Date(a).getTime();
  const tb = new Date(b).getTime();
  if (Number.isNaN(ta) || Number.isNaN(tb)) return 0;
  return Math.max(0, Math.floor((tb - ta) / 1000));
};

// ✅✅ NUEVO: segundos de una pausa ABIERTA (inicio marcado, fin aún no)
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
    ventanaEntradaOk,
  } = logic;

  // ✅✅ Los 3 hooks DENTRO del componente
  const [confirmSalida, setConfirmSalida] = useState(false);
  const [confirmBreak, setConfirmBreak] = useState(false);
  const [confirmAlmuerzo, setConfirmAlmuerzo] = useState(false);

  // ✅ Límites REALES del backend (config en BD), con fallback
  const breakLimite = logic.limitesBreakAlmuerzo?.break_min ?? 15;
  const almuerzoLimite = logic.limitesBreakAlmuerzo?.almuerzo_min ?? 45;
  const breakDur = minutosEntreISO(reg?.inicio_break, reg?.fin_break);
  const breakATiempo = breakDur !== null && breakDur <= breakLimite;
  const almuerzoDur = minutosEntreISO(reg?.inicio_almuerzo, reg?.fin_almuerzo);
  const almuerzoATiempo = almuerzoDur !== null && almuerzoDur <= almuerzoLimite;

  const banoActivo = isInBano;
  const banoExcedido =
    banoActivo && banoCountdown !== "--:--" && parseCountdown(banoCountdown) <= 0;
  // ✅ "En pausa" → candado para el resto de acciones
  const enPausa = shiftState === "BREAK" || shiftState === "LUNCH" || banoActivo;

  // ✅ Timestamps derivados del registro REAL del backend
  const entradaStr = toHHMM(reg?.entrada);
  const breakInicioStr = toHHMM(reg?.inicio_break);
  const breakFinStr = toHHMM(reg?.fin_break);
  const almuerzoInicioStr = toHHMM(reg?.inicio_almuerzo);
  const almuerzoFinStr = toHHMM(reg?.fin_almuerzo);
  const salidaStr = toHHMM(reg?.salida);

  const msDe = (iso: string) => new Date(iso).getTime();

  // ✅✅ CORREGIDO: conteo en SEGUNDOS para evitar el diente de sierra ±1 min
  const horasLab = (): string => {
    if (!reg?.entrada) return "--:--";

    // ✅ Jornada cerrada → valor oficial del backend (ya descuenta break/almuerzo)
    if (reg.salida) {
      return formatMinutos(
        (reporteHoy as any)?.horas_laborales_minutos ??
        Math.floor((msDe(reg.salida) - msDe(reg.entrada)) / 60000),
      );
    }

    // ✅ Jornada en curso → conteo en SEGUNDOS (sin truncamiento prematuro)
    const now = ahoraPeruMs();
    const totalSeg = Math.max(0, Math.floor((now - msDe(reg.entrada)) / 1000));

    const pausasSeg =
      // Breaks/almuerzos ya cerrados (fin − inicio) en SEGUNDOS
      segundosEntreISO(reg?.inicio_break, reg?.fin_break) +
      segundosEntreISO(reg?.inicio_almuerzo, reg?.fin_almuerzo) +
      // Break/almuerzo ABIERTO (se descuenta en vivo → la card se congela)
      segundosAbiertos(reg?.inicio_break, reg?.fin_break, now) +
      segundosAbiertos(reg?.inicio_almuerzo, reg?.fin_almuerzo, now) +
      // Baño usado hoy en SEGUNDOS (incluye el turno activo en vivo)
      parseCountdown(banoUsadoHoy);

    // ✅ Trunca a minutos SOLO al final → sin diente de sierra ±1
    return formatMinutos(Math.floor(Math.max(0, totalSeg - pausasSeg) / 60));
  };

  const horasExtras = (): string => {
    if ((reporteHoy as any)?.horas_extras_minutos != null)
      return formatMinutos((reporteHoy as any).horas_extras_minutos);
    if (!reg?.entrada) return "--:--";
    const end = reg.salida ? msDe(reg.salida) : nowMs;
    return formatMinutos(Math.floor((end - msDe(reg.entrada)) / 60000) - 480);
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
            <>
              {breakInicioStr}{" → "}
              <span className="text-orange-500 dark:text-orange-400">
                {horaMasMinutos(reg?.inicio_break, breakLimite)}
              </span>
            </>
          ) : breakFinStr !== "--:--" ? (
            <>
              {breakInicioStr}{" - "}
              <span
                className={
                  breakATiempo
                    ? "text-emerald-600 dark:text-emerald-400"
                    : "text-red-600 dark:text-red-400"
                }
              >
                {breakFinStr}
              </span>
            </>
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
            <>
              {almuerzoInicioStr}{" → "}
              <span className="text-orange-500 dark:text-orange-400">
                {horaMasMinutos(reg?.inicio_almuerzo, almuerzoLimite)}
              </span>
            </>
          ) : almuerzoFinStr !== "--:--" ? (
            <>
              {almuerzoInicioStr}{" - "}
              <span
                className={
                  almuerzoATiempo
                    ? "text-emerald-600 dark:text-emerald-400"
                    : "text-red-600 dark:text-red-400"
                }
              >
                {almuerzoFinStr}
              </span>
            </>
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
        sub:
          banoActivo && banoCountdown !== "--:--"
            ? `Quedan ${banoCountdown}`
            : undefined,
      },
      {
        label: "Horas Laborales",
        value: horasLab(),
        color: "border-sky-500/30",
        isActive: shiftState === "WORKING",
        // ✅✅ CORREGIDO: pregunta PRIMERO por pausa (cubre baño) y DESPUÉS por WORKING
        sub:
          shiftState === "BREAK" || shiftState === "LUNCH" || banoActivo
            ? "❚❚ En pausa"
            : shiftState === "WORKING"
              ? "● En curso"
              : shiftState === "ENDED"
                ? "Finalizada"
                : undefined,
        subClass:
          shiftState === "BREAK" || shiftState === "LUNCH" || banoActivo
            ? "text-amber-600 dark:text-amber-400"
            : shiftState === "WORKING"
              ? "text-emerald-600 dark:text-emerald-400"
              : "text-slate-400 dark:text-slate-500",
      },
      {
        label: "Horas Extras",
        value: horasExtras(),
        color: "border-indigo-500/30",
        isActive: ["WORKING", "BREAK", "LUNCH"].includes(shiftState) && new Date(nowMs).getHours() >= 15,
      },
    ];

  return (
    <>
      {/* PANEL DE BOTONES */}
      <section className="bg-white dark:bg-[#151c2c] border border-slate-200 dark:border-[#243049] rounded-xl p-5 shadow-lg flex flex-col gap-4 text-slate-900 dark:text-white">
        <h3 className="text-xs font-bold uppercase tracking-widest text-sky-600 dark:text-[#00e5ff] flex items-center gap-1.5">
          <LogIn size={14} /> Panel de Acciones de Jornada
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
          {/* ✅ ENTRADA (ventana de 5 min) */}
          <Button
            onClick={() => handleAction("entrada")}
            disabled={!puedeMarcarEntrada || loading === "entrada"}
            className={`h-20 font-black uppercase text-[10px] tracking-wider rounded-xl shadow-md transition-all duration-300 hover:scale-105 cursor-pointer flex flex-col justify-center items-center gap-1.5 ${puedeMarcarEntrada
              ? "bg-gradient-to-br from-emerald-500 to-teal-700 hover:from-emerald-400 hover:to-teal-600 text-white shadow-emerald-950/20"
              : "bg-slate-100 dark:bg-[#1f293d] border border-slate-200 dark:border-[#2e3f58] text-slate-400 dark:text-slate-500 cursor-not-allowed"
              }`}
          >
            <LogIn size={22} className={puedeMarcarEntrada ? "text-white" : "text-slate-300 dark:text-slate-600"} />
            <span>{loading === "entrada" ? "..." : "ENTRADA"}</span>
            {!puedeMarcarEntrada && !reg?.entrada && horaHabilitada && (
              <span className="text-[8px] font-mono tracking-widest text-slate-400 dark:text-slate-500">
                Desde {horaHabilitada}
              </span>
            )}
          </Button>

          {/* BAÑO */}
          <Button
            onClick={() => (banoActivo ? onReturnBano() : onBanoClick())}
            disabled={banoActivo ? false : shiftState !== "WORKING"}
            className={`h-20 font-black uppercase text-[10px] tracking-wider rounded-xl shadow-md transition-all duration-300 hover:scale-105 cursor-pointer flex flex-col justify-center items-center gap-1.5 ${banoActivo
              ? "bg-gradient-to-br from-green-500 to-emerald-600 hover:from-green-400 hover:to-emerald-500 text-white animate-pulse"
              : shiftState === "WORKING"
                ? "bg-gradient-to-br from-purple-500 to-indigo-700 hover:from-purple-400 hover:to-indigo-600 text-white"
                : "bg-slate-100 dark:bg-[#1f293d] border border-slate-200 dark:border-[#2e3f58] text-slate-400 dark:text-slate-500 cursor-not-allowed"
              }`}
          >
            <Smile size={22} className={banoActivo || shiftState === "WORKING" ? "text-white" : "text-slate-300 dark:text-slate-600"} />
            <span>{banoActivo ? "RETORNO BAÑO" : "IR AL BAÑO"}</span>
            {banoActivo && banoCountdown !== "--:--" && (
              <span className={`text-[8px] font-mono tracking-widest ${banoExcedido ? "text-red-300 animate-pulse" : "text-emerald-200"}`}>
                {banoCountdown}
              </span>
            )}
          </Button>

          {/* BREAK (inicio con modal, fin directo) */}
          <Button
            onClick={() => {
              if (shiftState === "BREAK") handleAction("fin_break");
              else setConfirmBreak(true);
            }}
            disabled={
              shiftState === "BREAK"
                ? !puedeFinalizarBreak || loading === "fin_break"
                : !puedeIniciarBreak || loading === "inicio_break"
                || shiftState === "LUNCH" || banoActivo
            }
            className={`h-20 font-black uppercase text-[10px] tracking-wider rounded-xl shadow-md transition-all duration-300 hover:scale-105 cursor-pointer flex flex-col justify-center items-center gap-1.5 ${shiftState === "BREAK"
              ? "bg-gradient-to-br from-green-500 to-emerald-600 hover:from-green-400 hover:to-emerald-500 text-white animate-pulse"
              : shiftState === "WORKING" && !banoActivo && puedeIniciarBreak
                ? "bg-gradient-to-br from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-white"
                : "bg-slate-100 dark:bg-[#1f293d] border border-slate-200 dark:border-[#2e3f58] text-slate-400 dark:text-slate-500 cursor-not-allowed"
              }`}
          >
            <Coffee size={22} className={shiftState === "BREAK" || (shiftState === "WORKING" && !banoActivo && puedeIniciarBreak) ? "text-white" : "text-slate-300 dark:text-slate-600"} />
            <span>{shiftState === "BREAK" ? "FIN BREAK" : "INICIAR BREAK"}</span>
          </Button>

          {/* ALMUERZO (inicio con modal, fin directo) */}
          <Button
            onClick={() => {
              if (shiftState === "LUNCH") handleAction("fin_almuerzo");
              else setConfirmAlmuerzo(true);
            }}
            disabled={
              shiftState === "LUNCH"
                ? !puedeFinalizarAlmuerzo || loading === "fin_almuerzo"
                : !puedeIniciarAlmuerzo || loading === "inicio_almuerzo"
                || shiftState === "BREAK" || banoActivo
            }
            className={`h-20 font-black uppercase text-[10px] tracking-wider rounded-xl shadow-md transition-all duration-300 hover:scale-105 cursor-pointer flex flex-col justify-center items-center gap-1.5 ${shiftState === "LUNCH"
              ? "bg-gradient-to-br from-green-500 to-emerald-600 hover:from-green-400 hover:to-emerald-500 text-white animate-pulse"
              : shiftState === "WORKING" && !banoActivo && puedeIniciarAlmuerzo
                ? "bg-gradient-to-br from-cyan-500 to-sky-700 hover:from-cyan-400 hover:to-sky-600 text-white"
                : "bg-slate-100 dark:bg-[#1f293d] border border-slate-200 dark:border-[#2e3f58] text-slate-400 dark:text-slate-500 cursor-not-allowed"
              }`}
          >
            <Utensils size={22} className={shiftState === "LUNCH" || (shiftState === "WORKING" && !banoActivo && puedeIniciarAlmuerzo) ? "text-white" : "text-slate-300 dark:text-slate-600"} />
            <span>{shiftState === "LUNCH" ? "FIN ALMUERZO" : "INICIAR ALMUERZO"}</span>
          </Button>

          {/* SALIDA (modal + candado en pausa) */}
          <Button
            onClick={() => setConfirmSalida(true)}
            disabled={!puedeMarcarSalida || loading === "salida" || enPausa}
            className={`h-20 font-black uppercase text-[10px] tracking-wider rounded-xl shadow-md transition-all duration-300 hover:scale-105 cursor-pointer flex flex-col justify-center items-center gap-1.5 ${puedeMarcarSalida && !enPausa
              ? "bg-gradient-to-br from-rose-500 to-red-700 hover:from-rose-400 hover:to-red-600 text-white shadow-rose-950/20"
              : shiftState === "ENDED"
                ? "bg-gradient-to-br from-rose-500 to-red-700 opacity-60 text-white cursor-not-allowed"
                : "bg-slate-100 dark:bg-[#1f293d] border border-slate-200 dark:border-[#2e3f58] text-slate-400 dark:text-slate-500 cursor-not-allowed"
              }`}
          >
            <LogOut size={22} className={puedeMarcarSalida && !enPausa ? "text-white" : "text-slate-300 dark:text-slate-600"} />
            <span>SALIDA</span>
          </Button>

          {/* DOCUMENTOS */}
          <Button
            onClick={onDocsClick}
            className="h-20 w-full font-black uppercase text-[10px] tracking-wider rounded-xl shadow-md bg-linear-to-br from-blue-600 to-indigo-800 hover:from-blue-500 hover:to-indigo-700 text-white transition-all duration-300 hover:scale-105 flex flex-col justify-center items-center gap-1.5 cursor-pointer border border-blue-500/20"
          >
            <FileText size={22} className="text-white" />
            <span>DOCUMENTOS</span>
          </Button>

          {/* REC. HONORARIOS */}
          <Button
            onClick={onReceiptsClick}
            className="h-20 w-full font-black uppercase text-[10px] tracking-wider rounded-xl shadow-md bg-linear-to-br from-fuchsia-600 to-purple-800 hover:from-fuchsia-500 hover:to-purple-700 text-white transition-all duration-300 hover:scale-105 flex flex-col justify-center items-center gap-1.5 cursor-pointer border border-fuchsia-500/20"
          >
            <Receipt size={22} className="text-white" />
            <span>REC. HONORARIOS</span>
          </Button>

          {/* VER FACTURA */}
          <Button
            onClick={onFacturaClick}
            className="h-20 w-full font-black uppercase text-[10px] tracking-wider rounded-xl shadow-md bg-linear-to-br from-sky-500 to-cyan-700 hover:from-sky-400 hover:to-cyan-600 text-white transition-all duration-300 hover:scale-105 flex flex-col justify-center items-center gap-1.5 cursor-pointer border border-sky-500/20"
          >
            <ReceiptText size={22} className="text-white" />
            <span>VER FACTURA</span>
          </Button>
        </div>
      </section>

      {/* HISTORIAL DE TIMESTAMPS DEL DÍA */}
      <section className="bg-white dark:bg-[#151c2c] border border-slate-200 dark:border-[#243049] rounded-xl p-5 shadow-lg text-slate-900 dark:text-white">
        <h3 className="text-xs font-bold uppercase tracking-widest text-sky-600 dark:text-[#00e5ff] flex items-center gap-1.5">
          <Clock size={14} /> Historial de Timestamps del día de hoy
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3 mt-4">
          {timestamps.map((t, idx) => (
            <div
              key={idx}
              className={`bg-slate-50 dark:bg-[#0b0f19] border-t-4 ${t.color} rounded-lg p-3 text-center ${t.isActive ? "ring-1 ring-sky-400/40" : ""}`}
            >
              <p className="text-[9px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-500">
                {t.label}
              </p>
              <p className={`mt-1 text-xs font-bold font-mono tabular-nums ${t.label === "Baño" && banoEnExceso
                ? "text-red-600 dark:text-red-400"
                : "text-slate-800 dark:text-white"
                }`}>
                {t.value}
              </p>
              {t.sub && (
                <p
                  className={`mt-0.5 text-[9px] font-bold font-mono tabular-nums ${t.subClass ?? "text-purple-500 dark:text-purple-300"
                    }`}
                >
                  {t.sub}
                </p>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* ✅ Modal SALIDA */}
      <ConfirmSalidaModal
        open={confirmSalida}
        onOpenChange={setConfirmSalida}
        loading={loading === "salida"}
        onConfirm={async () => {
          setConfirmSalida(false);
          await handleAction("salida");
        }}
      />

      {/* ✅ Modal BREAK (mismo componente, tone="break") */}
      <ConfirmSalidaModal
        open={confirmBreak}
        onOpenChange={setConfirmBreak}
        tone="break"
        limiteMin={breakLimite}
        loading={loading === "inicio_break"}
        onConfirm={async () => {
          setConfirmBreak(false);
          await handleAction("inicio_break");
        }}
      /> 

      {/* ✅ Modal ALMUERZO (mismo componente, tone="almuerzo") */}
      <ConfirmSalidaModal
        open={confirmAlmuerzo}
        onOpenChange={setConfirmAlmuerzo}
        tone="almuerzo"
        limiteMin={almuerzoLimite}
        loading={loading === "inicio_almuerzo"}
        onConfirm={async () => {
          setConfirmAlmuerzo(false);
          await handleAction("inicio_almuerzo");
        }}
      />
    </>
  );
} 