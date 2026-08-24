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
import type { TipoMarca } from "@/types/asistencia.types";

interface ActionPanelModuleProps {
  logic: UseAttendanceLogicReturn;
  nowMs: number;
  isInBano: boolean;
  banoCountdown: string;
  activeBano: null;
  onBanoClick: () => void;
  onReturnBano: () => void;
  onDocsClick: () => void;
  onReceiptsClick: () => void;
  onFacturaClick: () => void; // 👈 NUEVA
}

const formatTime = (dateStr: string | null): string => {
  if (!dateStr) return "--:--";
  const match = dateStr.match(/T(\d{2}):(\d{2})/);
  if (!match) return "--:--";
  let hours = parseInt(match[1], 10);
  const minutes = match[2];
  const ampm = hours >= 12 ? "PM" : "AM";
  hours = hours % 12 || 12;
  return `${hours.toString().padStart(2, "0")}:${minutes} ${ampm}`;
};

const convertirA24h = (timeStr: string): string => {
  if (timeStr === "--:--") return "--:--";
  try {
    const [time, modifier] = timeStr.split(" ");
    const [rawHours, minutes] = time.split(":").map(Number);
    const hours =
      modifier === "PM" && rawHours !== 12
        ? rawHours + 12
        : modifier === "AM" && rawHours === 12
          ? 0
          : rawHours;
    return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
  } catch {
    return timeStr;
  }
};

const calcularHoraRetorno = (
  horaInicio: string,
  minutosDuracion: number,
): string => {
  if (horaInicio === "--:--") return "--:--";
  try {
    const [time, modifier] = horaInicio.split(" ");
    const [rawHours, minutes] = time.split(":").map(Number);
    const hours =
      modifier === "PM" && rawHours !== 12
        ? rawHours + 12
        : modifier === "AM" && rawHours === 12
          ? 0
          : rawHours;
    const totalMinutes = hours * 60 + minutes + minutosDuracion;
    const newHours = Math.floor(totalMinutes / 60) % 24;
    const newMinutes = totalMinutes % 60;
    return `${String(newHours).padStart(2, "0")}:${String(newMinutes).padStart(2, "0")}`;
  } catch {
    return "--:--";
  }
};

const formatMinutos = (min: number): string => {
  const h = Math.floor(min / 60)
    .toString()
    .padStart(2, "0");
  const m = (min % 60).toString().padStart(2, "0");
  return `${h}:${m}`;
};

export function ActionPanelModule({
  logic,
  nowMs,
  isInBano,
  banoCountdown,
  onBanoClick,
  onReturnBano,
  onDocsClick,
  onReceiptsClick,
  onFacturaClick, // 👈 NUEVA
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
  } = logic;

  // ✅ Derivar timestamps desde el registro del backend
  const entradaStr = formatTime(reg?.entrada ?? null);
  const salidaStr = formatTime(reg?.salida ?? null);
  const breakInicioStr = formatTime(reg?.inicio_break ?? null);
  const breakFinStr = formatTime(reg?.fin_break ?? null);
  const almuerzoInicioStr = formatTime(reg?.inicio_almuerzo ?? null);
  const almuerzoFinStr = formatTime(reg?.fin_almuerzo ?? null);

  // ✅ Calcular horas laborales EN VIVO (desde registroActual)
  const calcularHorasLab = (): string => {
    if (!reg?.entrada) return "--:--";
    const finMs = reg.salida ? new Date(reg.salida).getTime() : nowMs;
    let totalMin = (finMs - new Date(reg.entrada).getTime()) / 60000;

    if (reg.inicio_break) {
      const finB = reg.fin_break ? new Date(reg.fin_break).getTime() : nowMs;
      totalMin -= (finB - new Date(reg.inicio_break).getTime()) / 60000;
    }
    if (reg.inicio_almuerzo) {
      const finA = reg.fin_almuerzo
        ? new Date(reg.fin_almuerzo).getTime()
        : nowMs;
      totalMin -= (finA - new Date(reg.inicio_almuerzo).getTime()) / 60000;
    }
    return formatMinutos(Math.max(0, Math.floor(totalMin)));
  };

  // ✅ Horas extras desde el reporte diario (backend ya las calculó)
  const horasExtrasStr =
    reg?.salida && reporteHoy
      ? formatMinutos(reporteHoy.horas_extras_minutos ?? 0)
      : "--:--";

  // ✅ Parsear countdown para detectar exceso de baño
  const parseCountdown = (str: string): number => {
    const parts = str.split(":");
    if (parts.length !== 2) return 0;
    const mins = parseInt(parts[0], 10);
    const secs = parseInt(parts[1], 10);
    return mins * 60 + secs;
  };

  const banoActivo = isInBano;
  const banoSeconds = parseCountdown(banoCountdown);
  const banoExcedido = banoSeconds <= 0 && banoActivo;

  // ✅ Mapear acciones a TipoMarca
  const handleMarkAction = (action: string) => {
    const tipoMap: Record<string, TipoMarca> = {
      entrada: "entrada",
      break_start: "inicio_break",
      break_fin: "fin_break",
      almuerzo_start: "inicio_almuerzo",
      almuerzo_fin: "fin_almuerzo",
      salida: "salida",
    };
    const tipo = tipoMap[action] || "entrada";
    handleAction(tipo);
  };

  return (
    <>
      {/* PANEL DE BOTONES */}
      <section className="bg-white dark:bg-[#151c2c] border border-slate-200 dark:border-[#243049] rounded-xl p-5 shadow-lg flex flex-col gap-4 text-slate-900 dark:text-white">
        <h3 className="text-xs font-bold uppercase tracking-widest text-sky-600 dark:text-[#00e5ff] flex items-center gap-1.5">
          <LogIn size={14} /> Panel de Acciones de Jornada
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
          {/* ENTRADA */}
          <Button
            onClick={() => handleMarkAction("entrada")}
            disabled={!puedeMarcarEntrada || loading === "entrada"}
            className={`h-20 font-black uppercase text-[10px] tracking-wider rounded-xl shadow-md transition-all duration-300 hover:scale-105 cursor-pointer flex flex-col justify-center items-center gap-1.5 ${
              puedeMarcarEntrada
                ? "bg-gradient-to-br from-emerald-500 to-teal-700 hover:from-emerald-400 hover:to-teal-600 text-white shadow-emerald-950/20"
                : "bg-gradient-to-br from-emerald-500 to-teal-700 opacity-60 text-white cursor-not-allowed"
            }`}
          >
            <LogIn
              size={22}
              className={
                puedeMarcarEntrada
                  ? "text-white"
                  : "text-slate-300 dark:text-slate-600"
              }
            />
            <span>{loading === "entrada" ? "..." : "ENTRADA"}</span>
          </Button>

          {/* BAÑO */}
          <Button
            onClick={() => (banoActivo ? onReturnBano() : onBanoClick())}
            disabled={
              !banoActivo &&
              shiftState !== "WORKING" &&
              shiftState !== "BREAK" &&
              shiftState !== "LUNCH"
            }
            className={`h-20 font-black uppercase text-[10px] tracking-wider rounded-xl shadow-md transition-all duration-300 hover:scale-105 cursor-pointer flex flex-col justify-center items-center gap-1.5 ${
              banoActivo
                ? "bg-gradient-to-br from-green-500 to-emerald-600 hover:from-green-400 hover:to-emerald-500 text-white animate-pulse"
                : shiftState === "WORKING" ||
                    shiftState === "BREAK" ||
                    shiftState === "LUNCH"
                  ? "bg-gradient-to-br from-purple-500 to-indigo-700 hover:from-purple-400 hover:to-indigo-600 text-white"
                  : "bg-gradient-to-br from-purple-500 to-indigo-700 opacity-60 text-white cursor-not-allowed"
            }`}
          >
            <Smile
              size={22}
              className={
                banoActivo || ["WORKING", "BREAK", "LUNCH"].includes(shiftState)
                  ? "text-white"
                  : "text-slate-300 dark:text-slate-600"
              }
            />
            <span>{banoActivo ? "RETORNO BAÑO" : "IR AL BAÑO"}</span>
            {banoActivo && (
              <span
                className={`text-[8px] font-mono tracking-widest ${banoExcedido ? "text-red-300 animate-pulse" : "text-emerald-200"}`}
              >
                {banoCountdown}
              </span>
            )}
          </Button>

          {/* BREAK */}
          <Button
            onClick={() =>
              handleMarkAction(
                shiftState === "BREAK" ? "break_fin" : "break_start",
              )
            }
            disabled={
              !(puedeIniciarBreak || puedeFinalizarBreak) ||
              loading === "inicio_break" ||
              loading === "fin_break"
            }
            className={`h-20 font-black uppercase text-[10px] tracking-wider rounded-xl shadow-md transition-all duration-300 hover:scale-105 cursor-pointer flex flex-col justify-center items-center gap-1.5 ${
              shiftState === "WORKING"
                ? "bg-gradient-to-br from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-white"
                : shiftState === "BREAK"
                  ? "bg-gradient-to-br from-green-500 to-emerald-600 hover:from-green-400 hover:to-emerald-500 text-white animate-pulse"
                  : "bg-gradient-to-br from-amber-500 to-orange-600 opacity-60 text-white cursor-not-allowed"
            }`}
          >
            <Coffee
              size={22}
              className={
                ["WORKING", "BREAK"].includes(shiftState)
                  ? "text-white"
                  : "text-slate-300 dark:text-slate-600"
              }
            />
            <span>
              {shiftState === "BREAK" ? "FIN BREAK" : "INICIAR BREAK"}
            </span>
            {shiftState === "BREAK" && (
              <span className="text-[8px] font-mono tracking-widest text-emerald-200">
                Corriendo...
              </span>
            )}
          </Button>

          {/* ALMUERZO */}
          <Button
            onClick={() =>
              handleMarkAction(
                shiftState === "LUNCH" ? "almuerzo_fin" : "almuerzo_start",
              )
            }
            disabled={
              !(puedeIniciarAlmuerzo || puedeFinalizarAlmuerzo) ||
              loading === "inicio_almuerzo" ||
              loading === "fin_almuerzo"
            }
            className={`h-20 font-black uppercase text-[10px] tracking-wider rounded-xl shadow-md transition-all duration-300 hover:scale-105 cursor-pointer flex flex-col justify-center items-center gap-1.5 ${
              shiftState === "WORKING"
                ? "bg-gradient-to-br from-cyan-500 to-sky-700 hover:from-cyan-400 hover:to-sky-600 text-white"
                : shiftState === "LUNCH"
                  ? "bg-gradient-to-br from-green-500 to-emerald-600 hover:from-green-400 hover:to-emerald-500 text-white animate-pulse"
                  : "bg-gradient-to-br from-cyan-500 to-sky-700 opacity-60 text-white cursor-not-allowed"
            }`}
          >
            <Utensils
              size={22}
              className={
                ["WORKING", "LUNCH"].includes(shiftState)
                  ? "text-white"
                  : "text-slate-300 dark:text-slate-600"
              }
            />
            <span>
              {shiftState === "LUNCH" ? "FIN ALMUERZO" : "INICIAR ALMUERZO"}
            </span>
            {shiftState === "LUNCH" && (
              <span className="text-[8px] font-mono tracking-widest text-emerald-200">
                Corriendo...
              </span>
            )}
          </Button>

          {/* SALIDA */}
          <Button
            onClick={() => handleMarkAction("salida")}
            disabled={!puedeMarcarSalida || loading === "salida"}
            className={`h-20 font-black uppercase text-[10px] tracking-wider rounded-xl shadow-md transition-all duration-300 hover:scale-105 cursor-pointer flex flex-col justify-center items-center gap-1.5 ${
              puedeMarcarSalida
                ? "bg-gradient-to-br from-rose-500 to-red-700 hover:from-rose-400 hover:to-red-600 text-white shadow-rose-950/20"
                : shiftState === "ENDED"
                  ? "bg-gradient-to-br from-rose-500 to-red-700 opacity-60 text-white cursor-not-allowed"
                  : "bg-slate-100 dark:bg-[#1f293d] border border-slate-200 dark:border-[#2e3f58] text-slate-400 dark:text-slate-500 cursor-not-allowed"
            }`}
          >
            <LogOut
              size={22}
              className={
                puedeMarcarSalida
                  ? "text-white"
                  : "text-slate-300 dark:text-slate-600"
              }
            />
            <span>{loading === "salida" ? "..." : "SALIDA"}</span>
          </Button>

          {/* DOCUMENTOS */}
          <Button
            onClick={onDocsClick}
            className="h-20 w-full font-black uppercase text-[10px] tracking-wider rounded-xl shadow-md bg-gradient-to-br from-blue-600 to-indigo-800 hover:from-blue-500 hover:to-indigo-700 text-white transition-all duration-300 hover:scale-105 flex flex-col justify-center items-center gap-1.5 cursor-pointer border border-blue-500/20"
          >
            <FileText size={22} className="text-white" />
            <span>DOCUMENTOS</span>
          </Button>

          {/* RECIBOS */}
          <Button
            onClick={onReceiptsClick}
            className="h-20 w-full font-black uppercase text-[10px] tracking-wider rounded-xl shadow-md bg-gradient-to-br from-violet-600 to-fuchsia-800 hover:from-violet-500 hover:to-fuchsia-700 text-white transition-all duration-300 hover:scale-105 flex flex-col justify-center items-center gap-1.5 cursor-pointer border border-violet-500/20"
          >
            <Receipt size={22} className="text-white" />
            <span>REC. HONORARIOS</span>
          </Button>

          {/* 🆕 NUEVO: VER FACTURA */}
          <Button
            onClick={onFacturaClick}
            className="h-20 w-full font-black uppercase text-[10px] tracking-wider rounded-xl shadow-md bg-linear-to-br from-sky-600 to-cyan-800 hover:from-sky-500 hover:to-cyan-700 text-white transition-all duration-300 hover:scale-105 flex flex-col justify-center items-center gap-1.5 cursor-pointer border border-sky-500/20"
          >
            <ReceiptText size={22} className="text-white" />
            <span>VER FACTURA</span>
          </Button>
        </div>
      </section>

      {/* FILA DE TIMESTAMPS DEL DÍA */}
      <section className="bg-white dark:bg-[#151c2c] border border-slate-200 dark:border-[#243049] rounded-xl p-5 shadow-lg text-slate-900 dark:text-white">
        <h3 className="text-xs font-bold uppercase tracking-widest text-sky-600 dark:text-[#00e5ff] mb-4 flex items-center gap-1.5">
          <Clock size={14} /> Historial de Timestamps del Día de Hoy
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
          {[
            {
              label: "Entrada",
              value: convertirA24h(entradaStr).slice(0, 5),
              color: "border-emerald-500/30",
              isActive: false,
            },
            {
              label: "Break",
              value:
                shiftState === "BREAK"
                  ? `${convertirA24h(breakInicioStr)} - ${convertirA24h(calcularHoraRetorno(breakInicioStr, 15))}`
                  : breakFinStr !== "--:--"
                    ? `${convertirA24h(breakInicioStr)} - ${convertirA24h(breakFinStr)}`
                    : "--:--",
              color: "border-amber-500/30",
              isActive: shiftState === "BREAK",
              isBreak: true,
            },
            {
              label: "Almuerzo",
              value:
                shiftState === "LUNCH"
                  ? `${convertirA24h(almuerzoInicioStr)} - ${convertirA24h(calcularHoraRetorno(almuerzoInicioStr, 45))}`
                  : almuerzoFinStr !== "--:--"
                    ? `${convertirA24h(almuerzoInicioStr)} - ${convertirA24h(almuerzoFinStr)}`
                    : "--:--",
              color: "border-cyan-500/30",
              isActive: shiftState === "LUNCH",
              isLunch: true,
            },
            {
              label: "Salida",
              value: convertirA24h(salidaStr).slice(0, 5),
              color: "border-rose-500/30",
              isActive: false,
            },
            {
              label: "Baño",
              value: banoCountdown,
              color: banoExcedido
                ? "border-red-500/60"
                : "border-purple-500/30",
              isActive: banoActivo,
              isBano: true,
            },
            {
              label: "Horas Laborales",
              value: calcularHorasLab(),
              color: "border-sky-500/30",
              isActive: shiftState === "WORKING",
            },
            {
              label: "Horas Extras",
              value: horasExtrasStr,
              color: "border-indigo-500/30",
              isActive:
                (["WORKING", "BREAK", "LUNCH"].includes(shiftState) ||
                  banoActivo) &&
                new Date(nowMs).getHours() >= 15,
            },
          ].map((t, idx) => (
            <div
              key={idx}
              className={`bg-slate-50 dark:bg-[#0b0f19] border-t-4 ${t.color} rounded-lg p-3 text-center shadow-inner flex flex-col justify-center relative`}
            >
              <span className="text-[9px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest leading-none mb-1.5 flex items-center justify-center gap-1">
                {t.label}
                {t.isActive && (
                  <span
                    className={`h-1.5 w-1.5 rounded-full animate-pulse ${t.isBano && banoExcedido ? "bg-red-500" : "bg-emerald-500"}`}
                  />
                )}
              </span>
              {(t.isBreak || t.isLunch) && t.isActive ? (
                <div className="flex items-center justify-center gap-1.5">
                  <span className="text-xs font-bold font-mono text-emerald-500 dark:text-emerald-400">
                    {convertirA24h(
                      t.isBreak ? breakInicioStr : almuerzoInicioStr,
                    )}
                  </span>
                  <span className="text-xs font-bold text-slate-400 dark:text-slate-500">
                    -
                  </span>
                  <span className="text-xs font-bold font-mono text-slate-400 dark:text-slate-500">
                    {convertirA24h(
                      calcularHoraRetorno(
                        t.isBreak ? breakInicioStr : almuerzoInicioStr,
                        t.isBreak ? 15 : 45,
                      ),
                    )}
                  </span>
                </div>
              ) : (t.isBreak || t.isLunch) &&
                (t.isBreak ? breakFinStr : almuerzoFinStr) !== "--:--" ? (
                <div className="flex items-center justify-center gap-1.5">
                  <span className="text-xs font-bold font-mono text-slate-800 dark:text-white">
                    {convertirA24h(
                      t.isBreak ? breakInicioStr : almuerzoInicioStr,
                    )}
                  </span>
                  <span className="text-xs font-bold text-slate-400 dark:text-slate-500">
                    -
                  </span>
                  <span className="text-xs font-bold font-mono text-slate-800 dark:text-white">
                    {convertirA24h(t.isBreak ? breakFinStr : almuerzoFinStr)}
                  </span>
                </div>
              ) : t.isBano ? (
                <span
                  className={`text-sm font-black font-mono tabular-nums ${banoExcedido ? "text-red-500 dark:text-red-400 animate-pulse" : banoActivo ? "text-emerald-500 dark:text-emerald-400" : "text-slate-800 dark:text-white"}`}
                >
                  {banoCountdown}
                </span>
              ) : (
                <span
                  className={`text-xs font-bold font-mono ${t.isActive ? "text-emerald-500 dark:text-emerald-400 font-bold" : "text-slate-800 dark:text-white"}`}
                >
                  {t.value}
                </span>
              )}
            </div>
          ))}
        </div>
      </section>
    </>
  );
}