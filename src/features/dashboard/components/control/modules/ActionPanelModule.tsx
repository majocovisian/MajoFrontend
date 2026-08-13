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
  onBanoClick: () => void;
  onReturnBano: () => void;
  onDocsClick: () => void;
  onReceiptsClick: () => void;
  onFacturaClick: () => void; // 👈 NUEVA
}

export function ActionPanelModule({
  logic,
  onBanoClick,
  onReturnBano,
  onDocsClick,
  onReceiptsClick,
  onFacturaClick, // 👈 NUEVA
}: ActionPanelModuleProps) {
  const {
    shiftState,
    empData,
    handleMarkAction,
    convertirA24h,
    calcularHoraRetorno,
    formatTimeHMS,
    calcularDiferenciaHoras,
    calcularHorasExtras,
    formatBanoTime,
  } = logic;

  return (
    <>
      {/* PANEL DE BOTONES */}
      <section className="bg-white dark:bg-[#151c2c] border border-slate-200 dark:border-[#243049] rounded-xl p-5 shadow-lg flex flex-col gap-4 text-slate-900 dark:text-white">
        <h3 className="text-xs font-bold uppercase tracking-widest text-sky-600 dark:text-[#00e5ff] flex items-center gap-1.5">
          <LogIn size={14} /> Panel de Acciones de Jornada
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
          <Button
            onClick={() => handleMarkAction("entrada")}
            disabled={shiftState !== "NOT_STARTED"}
            className={`h-20 font-black uppercase text-[10px] tracking-wider rounded-xl shadow-md transition-all duration-300 hover:scale-105 cursor-pointer flex flex-col justify-center items-center gap-1.5 ${shiftState === "NOT_STARTED" ? "bg-gradient-to-br from-emerald-500 to-teal-700 hover:from-emerald-400 hover:to-teal-600 text-white shadow-emerald-950/20" : "bg-gradient-to-br from-emerald-500 to-teal-700 opacity-60 text-white cursor-not-allowed"}`}
          >
            <LogIn
              size={22}
              className={
                shiftState === "NOT_STARTED"
                  ? "text-white"
                  : "text-slate-300 dark:text-slate-600"
              }
            />
            <span>ENTRADA</span>
          </Button>

          <Button
            onClick={() =>
              shiftState === "BATH" ? onReturnBano() : onBanoClick()
            }
            disabled={shiftState !== "WORKING" && shiftState !== "BATH"}
            className={`h-20 font-black uppercase text-[10px] tracking-wider rounded-xl shadow-md transition-all duration-300 hover:scale-105 cursor-pointer flex flex-col justify-center items-center gap-1.5 ${shiftState === "WORKING" ? "bg-gradient-to-br from-purple-500 to-indigo-700 hover:from-purple-400 hover:to-indigo-600 text-white" : shiftState === "BATH" ? "bg-gradient-to-br from-green-500 to-emerald-600 hover:from-green-400 hover:to-emerald-500 text-white animate-pulse" : "bg-gradient-to-br from-purple-500 to-indigo-700 opacity-60 text-white cursor-not-allowed"}`}
          >
            <Smile
              size={22}
              className={
                shiftState === "WORKING" || shiftState === "BATH"
                  ? "text-white"
                  : "text-slate-300 dark:text-slate-600"
              }
            />
            <span>{shiftState === "BATH" ? "RETORNO BAÑO" : "IR AL BAÑO"}</span>
            {shiftState === "BATH" && (
              <span className="text-[8px] font-mono tracking-widest text-emerald-200">
                Corriendo...
              </span>
            )}
          </Button>

          <Button
            onClick={() =>
              handleMarkAction(
                shiftState === "BREAK" ? "break_fin" : "break_start",
              )
            }
            disabled={
              !(shiftState === "WORKING" || shiftState === "BREAK") ||
              empData.registeredTimes.breakFin !== "--:--"
            }
            className={`h-20 font-black uppercase text-[10px] tracking-wider rounded-xl shadow-md transition-all duration-300 hover:scale-105 cursor-pointer flex flex-col justify-center items-center gap-1.5 ${shiftState === "WORKING" ? "bg-gradient-to-br from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-white" : shiftState === "BREAK" ? "bg-gradient-to-br from-green-500 to-emerald-600 hover:from-green-400 hover:to-emerald-500 text-white animate-pulse" : "bg-gradient-to-br from-amber-500 to-orange-600 opacity-60 text-white cursor-not-allowed"}`}
          >
            <Coffee
              size={22}
              className={
                shiftState === "WORKING" || shiftState === "BREAK"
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

          <Button
            onClick={() =>
              handleMarkAction(
                shiftState === "LUNCH" ? "almuerzo_fin" : "almuerzo_start",
              )
            }
            disabled={
              !(shiftState === "WORKING" || shiftState === "LUNCH") ||
              empData.registeredTimes.almuerzoFin !== "--:--"
            }
            className={`h-20 font-black uppercase text-[10px] tracking-wider rounded-xl shadow-md transition-all duration-300 hover:scale-105 cursor-pointer flex flex-col justify-center items-center gap-1.5 ${shiftState === "WORKING" ? "bg-gradient-to-br from-cyan-500 to-sky-700 hover:from-cyan-400 hover:to-sky-600 text-white" : shiftState === "LUNCH" ? "bg-gradient-to-br from-green-500 to-emerald-600 hover:from-green-400 hover:to-emerald-500 text-white animate-pulse" : "bg-gradient-to-br from-cyan-500 to-sky-700 opacity-60 text-white cursor-not-allowed"}`}
          >
            <Utensils
              size={22}
              className={
                shiftState === "WORKING" || shiftState === "LUNCH"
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

          <Button
            onClick={() => handleMarkAction("salida")}
            disabled={
              !["WORKING", "BREAK", "LUNCH", "BATH"].includes(shiftState)
            }
            className={`h-20 font-black uppercase text-[10px] tracking-wider rounded-xl shadow-md transition-all duration-300 hover:scale-105 cursor-pointer flex flex-col justify-center items-center gap-1.5 ${["WORKING", "BREAK", "LUNCH", "BATH"].includes(shiftState) ? "bg-gradient-to-br from-rose-500 to-red-700 hover:from-rose-400 hover:to-red-600 text-white shadow-rose-950/20" : shiftState === "ENDED" ? "bg-gradient-to-br from-rose-500 to-red-700 opacity-60 text-white cursor-not-allowed" : "bg-slate-100 dark:bg-[#1f293d] border border-slate-200 dark:border-[#2e3f58] text-slate-400 dark:text-slate-500 cursor-not-allowed"}`}
          >
            <LogOut
              size={22}
              className={
                ["WORKING", "BREAK", "LUNCH", "BATH"].includes(shiftState)
                  ? "text-white"
                  : "text-slate-300 dark:text-slate-600"
              }
            />
            <span>SALIDA</span>
          </Button>

          <Button
            onClick={onDocsClick}
            className="h-20 w-full font-black uppercase text-[10px] tracking-wider rounded-xl shadow-md bg-linear-to-br from-blue-600 to-indigo-800 hover:from-blue-500 hover:to-indigo-700 text-white transition-all duration-300 hover:scale-105 flex flex-col justify-center items-center gap-1.5 cursor-pointer border border-blue-500/20"
          >
            <FileText size={22} className="text-white" />
            <span>DOCUMENTOS</span>
          </Button>

          <Button
            onClick={onReceiptsClick}
            className="h-20 w-full font-black uppercase text-[10px] tracking-wider rounded-xl shadow-md bg-linear-to-br from-violet-600 to-fuchsia-800 hover:from-violet-500 hover:to-fuchsia-700 text-white transition-all duration-300 hover:scale-105 flex flex-col justify-center items-center gap-1.5 cursor-pointer border border-violet-500/20"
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
              value:
                empData.registeredTimes.entrada &&
                empData.registeredTimes.entrada !== "--:--"
                  ? convertirA24h(empData.registeredTimes.entrada).slice(0, 5)
                  : "--:--",
              color: "border-emerald-500/30",
              isActive: false,
            },
            {
              label: "Break",
              value:
                shiftState === "BREAK"
                  ? `${convertirA24h(empData.registeredTimes.breakInicio)} - ${convertirA24h(calcularHoraRetorno(empData.registeredTimes.breakInicio, 15))}`
                  : empData.registeredTimes.breakFin &&
                      empData.registeredTimes.breakFin !== "--:--"
                    ? `${convertirA24h(empData.registeredTimes.breakInicio)} - ${convertirA24h(empData.registeredTimes.breakFin)}`
                    : empData.breakSeconds && empData.breakSeconds > 0
                      ? formatTimeHMS(empData.breakSeconds)
                      : "--:--",
              color: "border-amber-500/30",
              isActive: shiftState === "BREAK",
              isBreak: true,
            },
            {
              label: "Almuerzo",
              value:
                shiftState === "LUNCH"
                  ? `${convertirA24h(empData.registeredTimes.almuerzoInicio)} - ${convertirA24h(calcularHoraRetorno(empData.registeredTimes.almuerzoInicio, 45))}`
                  : empData.registeredTimes.almuerzoFin &&
                      empData.registeredTimes.almuerzoFin !== "--:--"
                    ? `${convertirA24h(empData.registeredTimes.almuerzoInicio)} - ${convertirA24h(empData.registeredTimes.almuerzoFin)}`
                    : empData.lunchSeconds && empData.lunchSeconds > 0
                      ? formatTimeHMS(empData.lunchSeconds)
                      : "--:--",
              color: "border-cyan-500/30",
              isActive: shiftState === "LUNCH",
              isLunch: true,
            },
            {
              label: "Salida",
              value:
                empData.registeredTimes.salida &&
                empData.registeredTimes.salida !== "--:--"
                  ? convertirA24h(empData.registeredTimes.salida).slice(0, 5)
                  : "--:--",
              color: "border-rose-500/30",
              isActive: false,
            },
            {
              label: "Baño",
              value:
                shiftState === "BATH"
                  ? formatBanoTime(empData.bathSeconds ?? 1200)
                  : empData.bathSeconds &&
                      empData.bathSeconds > 0 &&
                      empData.bathSeconds !== 1200
                    ? formatTimeHMS(empData.bathSeconds)
                    : "--:--",
              color: "border-purple-500/30",
              isActive: shiftState === "BATH",
            },
            {
              label: "Horas Laborales",
              value:
                empData.registeredTimes.entrada &&
                empData.registeredTimes.entrada !== "--:--"
                  ? formatTimeHMS(empData.workingSeconds || 0).slice(0, 5)
                  : "--:--",
              color: "border-sky-500/30",
              isActive: shiftState === "WORKING",
            },
            {
              label: "Horas Extras",
              value:
                empData.registeredTimes.entrada &&
                empData.registeredTimes.entrada !== "--:--"
                  ? calcularHorasExtras(
                      calcularDiferenciaHoras(
                        empData.registeredTimes.entrada,
                        empData.registeredTimes.salida,
                      ),
                    )
                  : "--:--",
              color: "border-indigo-500/30",
              isActive:
                ["WORKING", "BREAK", "LUNCH", "BATH"].includes(shiftState) &&
                new Date().getHours() >= 15,
            },
          ].map((t, idx) => (
            <div
              key={idx}
              className={`bg-slate-50 dark:bg-[#0b0f19] border-t-4 ${t.color} rounded-lg p-3 text-center shadow-inner flex flex-col justify-center relative`}
            >
              <span className="text-[9px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest leading-none mb-1.5 flex items-center justify-center gap-1">
                {t.label}
                {t.isActive && (
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                )}
              </span>
              {(t.isBreak || t.isLunch) && t.isActive ? (
                <div className="flex items-center justify-center gap-1.5">
                  <span className="text-xs font-bold font-mono text-emerald-500 dark:text-emerald-400">
                    {convertirA24h(
                      empData.registeredTimes[
                        t.isBreak ? "breakInicio" : "almuerzoInicio"
                      ],
                    )}
                  </span>
                  <span className="text-xs font-bold text-slate-400 dark:text-slate-500">
                    -
                  </span>
                  <span className="text-xs font-bold font-mono text-slate-400 dark:text-slate-500">
                    {convertirA24h(
                      calcularHoraRetorno(
                        empData.registeredTimes[
                          t.isBreak ? "breakInicio" : "almuerzoInicio"
                        ],
                        t.isBreak ? 15 : 45,
                      ),
                    )}
                  </span>
                </div>
              ) : (t.isBreak || t.isLunch) &&
                empData.registeredTimes[
                  t.isBreak ? "breakFin" : "almuerzoFin"
                ] &&
                empData.registeredTimes[
                  t.isBreak ? "breakFin" : "almuerzoFin"
                ] !== "--:--" ? (
                <div className="flex items-center justify-center gap-1.5">
                  <span className="text-xs font-bold font-mono text-slate-800 dark:text-white">
                    {convertirA24h(
                      empData.registeredTimes[
                        t.isBreak ? "breakInicio" : "almuerzoInicio"
                      ],
                    )}
                  </span>
                  <span className="text-xs font-bold text-slate-400 dark:text-slate-500">
                    -
                  </span>
                  <span className="text-xs font-bold font-mono text-slate-800 dark:text-white">
                    {convertirA24h(
                      empData.registeredTimes[
                        t.isBreak ? "breakFin" : "almuerzoFin"
                      ],
                    )}
                  </span>
                </div>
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