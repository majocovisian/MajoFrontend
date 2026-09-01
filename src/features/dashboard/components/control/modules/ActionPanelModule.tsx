// src/features/dashboard/components/control/modules/ActionPanelModule.tsx
"use client";
import React from "react";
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
import type { UseAttendanceLogicReturn } from "../hooks/useAttendanceLogic";

interface ActionPanelModuleProps {
  logic: UseAttendanceLogicReturn;
  nowMs?: number;
  isInBano?: boolean;
  banoCountdown?: string;   // remanente del día (para el botón RETORNO BAÑO)
  banoUsadoHoy?: string;    // ✅ total usado hoy (para la tarjetita BAÑO)
  banoEnExceso?: boolean;   // ✅ si superó los 20 min
  activeBano?: any;
  onBanoClick: () => void;
  onReturnBano: () => void;
  onDocsClick: () => void;
  onReceiptsClick: () => void;
  onFacturaClick: () => void;
}

// ─── Helpers locales (ISO → HH:MM) ───
const toHHMM = (v: any): string => {
  if (!v || v === "--:--") return "--:--";
  const s = String(v);
  const m = s.match(/T(\d{2}):(\d{2})/);
  if (m) return `${m[1]}:${m[2]}`;
  const m12 = s.match(/(\d{1,2}):(\d{2})\s*(AM|PM)?/i);
  if (m12) {
    let h = parseInt(m12[1], 10);
    const p = (m12[3] || "").toUpperCase();
    if (p === "PM" && h !== 12) h += 12;
    if (p === "AM" && h === 12) h = 0;
    return `${String(h).padStart(2, "0")}:${m12[2]}`;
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

  const banoActivo = isInBano;
  const banoExcedido =
    banoActivo && banoCountdown !== "--:--" && parseCountdown(banoCountdown) <= 0;

  // ✅ Timestamps derivados del registro REAL del backend
  const entradaStr = toHHMM(reg?.entrada);
  const breakInicioStr = toHHMM(reg?.inicio_break);
  const breakFinStr = toHHMM(reg?.fin_break);
  const almuerzoInicioStr = toHHMM(reg?.inicio_almuerzo);
  const almuerzoFinStr = toHHMM(reg?.fin_almuerzo);
  const salidaStr = toHHMM(reg?.salida);

  const msDe = (iso: string) => new Date(iso).getTime();
  const horasLab = (): string => {
    if ((reporteHoy as any)?.horas_laborales_minutos != null)
      return formatMinutos((reporteHoy as any).horas_laborales_minutos);
    if (!reg?.entrada) return "--:--";
    const end = reg.salida ? msDe(reg.salida) : nowMs;
    return formatMinutos(Math.floor((end - msDe(reg.entrada)) / 60000));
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
    value: string;
    color: string;
    isActive: boolean;
    sub?: string;
  }[] = [
      { label: "Entrada", value: entradaStr, color: "border-emerald-500/30", isActive: shiftState !== "NOT_STARTED" },
      {
        label: "Break",
        value:
          shiftState === "BREAK"
            ? `${breakInicioStr} - ...`
            : breakFinStr !== "--:--"
              ? `${breakInicioStr} - ${breakFinStr}`
              : "--:--",
        color: "border-amber-500/30",
        isActive: shiftState === "BREAK",
      },
      {
        label: "Almuerzo",
        value:
          shiftState === "LUNCH"
            ? `${almuerzoInicioStr} - ...`
            : almuerzoFinStr !== "--:--"
              ? `${almuerzoInicioStr} - ${almuerzoFinStr}`
              : "--:--",
        color: "border-cyan-500/30",
        isActive: shiftState === "LUNCH",
      },
      { label: "Salida", value: salidaStr, color: "border-rose-500/30", isActive: shiftState === "ENDED" },
      {
        // ✅ BAÑO: usado del día (segundos en vivo) + remanente descontando debajo
        label: "Baño",
        value: banoUsadoHoy ?? "--:--",
        color: banoEnExceso ? "border-red-500/60" : "border-purple-500/30",
        isActive: banoActivo,
        sub:
          banoActivo && banoCountdown !== "--:--"
            ? `Quedan ${banoCountdown}`
            : undefined,
      },
      { label: "Horas Laborales", value: horasLab(), color: "border-sky-500/30", isActive: shiftState === "WORKING" },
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
              : "bg-gradient-to-br from-emerald-500 to-teal-700 opacity-60 text-white cursor-not-allowed"
              }`}
          >
            <LogIn size={22} className={puedeMarcarEntrada ? "text-white" : "text-slate-300 dark:text-slate-600"} />
            <span>{loading === "entrada" ? "..." : "ENTRADA"}</span>
            {!puedeMarcarEntrada && !reg?.entrada && horaHabilitada && (
              <span className="text-[8px] font-mono tracking-widest text-emerald-100">
                Desde {horaHabilitada}
              </span>
            )}
          </Button>

          {/* BAÑO (botón: usa banoCountdown = remanente) */}
          <Button
            onClick={() => (banoActivo ? onReturnBano() : onBanoClick())}
            disabled={!banoActivo && !["WORKING", "BREAK", "LUNCH"].includes(shiftState)}
            className={`h-20 font-black uppercase text-[10px] tracking-wider rounded-xl shadow-md transition-all duration-300 hover:scale-105 cursor-pointer flex flex-col justify-center items-center gap-1.5 ${banoActivo
              ? "bg-gradient-to-br from-green-500 to-emerald-600 hover:from-green-400 hover:to-emerald-500 text-white animate-pulse"
              : ["WORKING", "BREAK", "LUNCH"].includes(shiftState)
                ? "bg-gradient-to-br from-purple-500 to-indigo-700 hover:from-purple-400 hover:to-indigo-600 text-white"
                : "bg-gradient-to-br from-purple-500 to-indigo-700 opacity-60 text-white cursor-not-allowed"
              }`}
          >
            <Smile size={22} className={banoActivo || ["WORKING", "BREAK", "LUNCH"].includes(shiftState) ? "text-white" : "text-slate-300 dark:text-slate-600"} />
            <span>{banoActivo ? "RETORNO BAÑO" : "IR AL BAÑO"}</span>
            {banoActivo && banoCountdown !== "--:--" && (
              <span className={`text-[8px] font-mono tracking-widest ${banoExcedido ? "text-red-300 animate-pulse" : "text-emerald-200"}`}>
                {banoCountdown}
              </span>
            )}
          </Button>

          {/* BREAK */}
          <Button
            onClick={() => handleAction(shiftState === "BREAK" ? "fin_break" : "inicio_break")}
            disabled={shiftState === "BREAK" ? !puedeFinalizarBreak || loading === "fin_break" : !puedeIniciarBreak || loading === "inicio_break"}
            className={`h-20 font-black uppercase text-[10px] tracking-wider rounded-xl shadow-md transition-all duration-300 hover:scale-105 cursor-pointer flex flex-col justify-center items-center gap-1.5 ${shiftState === "BREAK"
              ? "bg-gradient-to-br from-green-500 to-emerald-600 hover:from-green-400 hover:to-emerald-500 text-white animate-pulse"
              : shiftState === "WORKING"
                ? "bg-gradient-to-br from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-white"
                : "bg-gradient-to-br from-amber-500 to-orange-600 opacity-60 text-white cursor-not-allowed"
              }`}
          >
            <Coffee size={22} className={shiftState === "WORKING" || shiftState === "BREAK" ? "text-white" : "text-slate-300 dark:text-slate-600"} />
            <span>{shiftState === "BREAK" ? "FIN BREAK" : "INICIAR BREAK"}</span>
          </Button>

          {/* ALMUERZO */}
          <Button
            onClick={() => handleAction(shiftState === "LUNCH" ? "fin_almuerzo" : "inicio_almuerzo")}
            disabled={shiftState === "LUNCH" ? !puedeFinalizarAlmuerzo || loading === "fin_almuerzo" : !puedeIniciarAlmuerzo || loading === "inicio_almuerzo"}
            className={`h-20 font-black uppercase text-[10px] tracking-wider rounded-xl shadow-md transition-all duration-300 hover:scale-105 cursor-pointer flex flex-col justify-center items-center gap-1.5 ${shiftState === "LUNCH"
              ? "bg-gradient-to-br from-green-500 to-emerald-600 hover:from-green-400 hover:to-emerald-500 text-white animate-pulse"
              : shiftState === "WORKING"
                ? "bg-gradient-to-br from-cyan-500 to-sky-700 hover:from-cyan-400 hover:to-sky-600 text-white"
                : "bg-gradient-to-br from-cyan-500 to-sky-700 opacity-60 text-white cursor-not-allowed"
              }`}
          >
            <Utensils size={22} className={shiftState === "WORKING" || shiftState === "LUNCH" ? "text-white" : "text-slate-300 dark:text-slate-600"} />
            <span>{shiftState === "LUNCH" ? "FIN ALMUERZO" : "INICIAR ALMUERZO"}</span>
          </Button>

          {/* SALIDA */}
          <Button
            onClick={() => handleAction("salida")}
            disabled={!puedeMarcarSalida || loading === "salida"}
            className={`h-20 font-black uppercase text-[10px] tracking-wider rounded-xl shadow-md transition-all duration-300 hover:scale-105 cursor-pointer flex flex-col justify-center items-center gap-1.5 ${puedeMarcarSalida
              ? "bg-gradient-to-br from-rose-500 to-red-700 hover:from-rose-400 hover:to-red-600 text-white shadow-rose-950/20"
              : shiftState === "ENDED"
                ? "bg-gradient-to-br from-rose-500 to-red-700 opacity-60 text-white cursor-not-allowed"
                : "bg-slate-100 dark:bg-[#1f293d] border border-slate-200 dark:border-[#2e3f58] text-slate-400 dark:text-slate-500 cursor-not-allowed"
              }`}
          >
            <LogOut size={22} className={puedeMarcarSalida ? "text-white" : "text-slate-300 dark:text-slate-600"} />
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
              <p className={`mt-1 text-xs font-bold font-mono tabular-nums ${
                t.label === "Baño" && banoEnExceso
                  ? "text-red-600 dark:text-red-400"
                  : "text-slate-800 dark:text-white"
                }`}>
                {t.value}
              </p>
              {t.sub && (
                <p className="mt-0.5 text-[9px] font-bold font-mono tabular-nums text-purple-500 dark:text-purple-300">
                  {t.sub}
                </p>
              )}
            </div>
          ))}
        </div>
      </section>
    </>
  );
}