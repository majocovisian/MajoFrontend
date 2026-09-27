"use client";
import * as React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import {
  Clock,
  Award,
  Zap,
  Sparkles,
  Gem,
  Trophy,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  XCircle,
  FileText,
} from "lucide-react";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ReglasRankingModal({ open, onOpenChange }: Props) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[94vw] max-w-5xl sm:max-w-5xl lg:max-w-6xl max-h-[90vh] overflow-y-auto rounded-3xl border border-slate-200 bg-white p-5 sm:p-7 shadow-2xl dark:border-slate-800 dark:bg-slate-900 dark:text-white">
        <DialogHeader className="space-y-1.5 text-left border-b border-slate-100 pb-4 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white shadow-lg shadow-blue-500/20 dark:bg-gradient-to-br dark:from-blue-600 dark:to-indigo-600">
              <Trophy size={22} />
            </div>
            <div>
              <DialogTitle className="text-xl sm:text-2xl font-black uppercase text-slate-900 tracking-tight dark:text-white">
                Reglas del Ranking & Sistema de Puntos
              </DialogTitle>
              <DialogDescription className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Guía oficial de puntuación diaria, anticipación y bonos por rachas semanales en el ranking de asistencia.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-5 pt-3 font-inter text-xs">
          {/* BANNER SUPERIOR: VENTANA DE HABILITACIÓN 10 MIN */}
          <div className="rounded-2xl border border-blue-200/70 bg-gradient-to-r from-blue-50 via-indigo-50 to-blue-50/50 p-4 dark:border-blue-900/50 dark:from-blue-950/40 dark:via-indigo-950/30 dark:to-blue-950/20 shadow-xs">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white shadow-md shadow-blue-500/20">
                <Clock size={20} />
              </div>
              <div className="space-y-0.5">
                <h3 className="text-xs font-black uppercase tracking-wider text-blue-950 dark:text-blue-200">
                  Ventana de Marcación: 10 Minutos Antes
                </h3>
                <p className="text-[11px] leading-relaxed font-medium text-blue-900/90 dark:text-blue-300">
                  El botón de entrada se habilita automáticamente <strong className="font-black text-blue-950 dark:text-white">10 minutos antes</strong> de tu horario (ej. entrada <strong>08:00 AM</strong> → marcación habilitada desde las <strong>07:50 AM</strong>).
                </p>
              </div>
            </div>
          </div>

          {/* LAYOUT HORIZONTAL DE 2 COLUMNAS */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* COLUMNA IZQUIERDA: TABLA DE PUNTAJES DIARIOS (7 COLUMNAS) */}
            <div className="lg:col-span-7 space-y-2.5">
              <div className="flex items-center gap-2">
                <Award size={16} className="text-blue-600 dark:text-blue-400" />
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-800 dark:text-slate-200">
                  Puntajes Diarios por Tramo
                </h4>
              </div>

              <div className="overflow-hidden rounded-2xl border border-slate-200 shadow-xs dark:border-slate-800">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-slate-100/80 text-[10px] font-black uppercase tracking-wider text-slate-500 dark:bg-slate-800/80 dark:text-slate-400">
                    <tr>
                      <th className="px-3.5 py-2">Condición / Ventana</th>
                      <th className="px-3 py-2">Ejemplo (Turno 08:00 AM)</th>
                      <th className="px-3 py-2 text-right">Puntos</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-[11px] dark:divide-slate-800/80">
                    <tr className="bg-emerald-50/50 dark:bg-emerald-950/20">
                      <td className="px-3.5 py-2 font-bold text-emerald-800 dark:text-emerald-300 whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <Gem size={14} className="text-cyan-600 dark:text-cyan-400 shrink-0" />
                          <span>Anticipación Excelente (6-10 min antes)</span>
                        </div>
                      </td>
                      <td className="px-3 py-2 text-slate-600 dark:text-slate-300 font-semibold whitespace-nowrap">07:50 — 07:54 AM</td>
                      <td className="px-3 py-2 text-right font-black text-emerald-600 dark:text-emerald-400">110 pts</td>
                    </tr>
                    <tr className="bg-emerald-50/20 dark:bg-emerald-950/10">
                      <td className="px-3.5 py-2 font-bold text-emerald-700 dark:text-emerald-400 whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <Trophy size={14} className="text-amber-500 shrink-0" />
                          <span>Anticipación Buena (3-5 min antes)</span>
                        </div>
                      </td>
                      <td className="px-3 py-2 text-slate-600 dark:text-slate-300 font-semibold whitespace-nowrap">07:55 — 07:57 AM</td>
                      <td className="px-3 py-2 text-right font-black text-emerald-600 dark:text-emerald-400">105 pts</td>
                    </tr>
                    <tr>
                      <td className="px-3.5 py-2 font-bold text-blue-700 dark:text-blue-400 whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <Zap size={14} className="text-blue-500 shrink-0" />
                          <span>Anticipación Estándar (1-2 min antes)</span>
                        </div>
                      </td>
                      <td className="px-3 py-2 text-slate-600 dark:text-slate-300 font-semibold whitespace-nowrap">07:58 — 07:59 AM</td>
                      <td className="px-3 py-2 text-right font-black text-blue-600 dark:text-blue-400">102 pts</td>
                    </tr>
                    <tr>
                      <td className="px-3.5 py-2 font-bold text-slate-800 dark:text-slate-200 whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <CheckCircle2 size={14} className="text-slate-600 dark:text-slate-300 shrink-0" />
                          <span>Puntual Exacto</span>
                        </div>
                      </td>
                      <td className="px-3 py-2 text-slate-600 dark:text-slate-300 font-semibold whitespace-nowrap">08:00:00 — 08:00:59 AM</td>
                      <td className="px-3 py-2 text-right font-black text-slate-800 dark:text-slate-200">100 pts</td>
                    </tr>
                    <tr className="bg-amber-50/40 dark:bg-amber-950/20">
                      <td className="px-3.5 py-2 font-bold text-amber-800 dark:text-amber-400 whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <AlertTriangle size={14} className="text-amber-600 shrink-0" />
                          <span>Tardanza Leve (1 a 14 min)</span>
                        </div>
                      </td>
                      <td className="px-3 py-2 text-slate-600 dark:text-slate-300 font-semibold whitespace-nowrap">08:01 — 08:14 AM</td>
                      <td className="px-3 py-2 text-right font-black text-amber-600 dark:text-amber-400">80 pts</td>
                    </tr>
                    <tr className="bg-orange-50/40 dark:bg-orange-950/20">
                      <td className="px-3.5 py-2 font-bold text-orange-800 dark:text-orange-400 whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <AlertCircle size={14} className="text-orange-600 shrink-0" />
                          <span>Tardanza Moderada (15 a 29 min)</span>
                        </div>
                      </td>
                      <td className="px-3 py-2 text-slate-600 dark:text-slate-300 font-semibold whitespace-nowrap">08:15 — 08:29 AM</td>
                      <td className="px-3 py-2 text-right font-black text-orange-600 dark:text-orange-400">60 pts</td>
                    </tr>
                    <tr className="bg-red-50/40 dark:bg-red-950/20">
                      <td className="px-3.5 py-2 font-bold text-red-800 dark:text-red-400 whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <XCircle size={14} className="text-red-600 shrink-0" />
                          <span>Tardanza Grave (30+ min)</span>
                        </div>
                      </td>
                      <td className="px-3 py-2 text-slate-600 dark:text-slate-300 font-semibold whitespace-nowrap">08:30 AM en adelante</td>
                      <td className="px-3 py-2 text-right font-black text-red-600 dark:text-red-400">40 pts</td>
                    </tr>
                    <tr className="bg-purple-50/30 dark:bg-purple-950/20">
                      <td className="px-3.5 py-2 font-bold text-purple-800 dark:text-purple-300 whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <FileText size={14} className="text-purple-600 shrink-0" />
                          <span>Tardanza Justificada</span>
                        </div>
                      </td>
                      <td className="px-3 py-2 text-slate-600 dark:text-slate-300 font-semibold whitespace-nowrap">Permiso / Papeleta aprobada</td>
                      <td className="px-3 py-2 text-right font-black text-purple-600 dark:text-purple-400">20 pts</td>
                    </tr>
                    <tr className="bg-slate-50 dark:bg-slate-900/60">
                      <td className="px-3.5 py-2 font-bold text-slate-400 whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <XCircle size={14} className="text-slate-400 shrink-0" />
                          <span>Falta / Inasistencia</span>
                        </div>
                      </td>
                      <td className="px-3 py-2 text-slate-400 font-semibold whitespace-nowrap">Sin marcación</td>
                      <td className="px-3 py-2 text-right font-black text-slate-400">0 pts</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* COLUMNA DERECHA: BONOS POR RACHAS SEMANALES (5 COLUMNAS) */}
            <div className="lg:col-span-5 space-y-3">
              <div className="flex items-center gap-2">
                <Zap size={16} className="text-blue-500" />
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-800 dark:text-slate-200">
                  Bonos de Rachas Semanales
                </h4>
              </div>

              <div className="space-y-2.5">
                <div className="rounded-2xl border border-cyan-200 bg-gradient-to-r from-cyan-50 via-blue-50 to-white p-3.5 dark:border-cyan-800/40 dark:from-cyan-950/40 dark:via-blue-950/30 dark:to-slate-900 shadow-xs">
                  <div className="flex items-center justify-between mb-1">
                    <Badge className="bg-cyan-600 text-white font-black text-[10px] uppercase px-2 py-0.5 flex items-center gap-1">
                      <Gem size={11} /> Racha Diamante
                    </Badge>
                    <span className="font-black text-xs text-cyan-700 dark:text-cyan-300">+30 PTS EXTRA</span>
                  </div>
                  <p className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 leading-snug">
                    5 días laborables de la semana marcando en anticipación excelente (6 a 10 min antes).
                  </p>
                </div>

                <div className="rounded-2xl border border-amber-200 bg-gradient-to-r from-amber-50 via-yellow-50 to-white p-3.5 dark:border-amber-800/40 dark:from-amber-950/40 dark:via-yellow-950/30 dark:to-slate-900 shadow-xs">
                  <div className="flex items-center justify-between mb-1">
                    <Badge className="bg-amber-600 text-white font-black text-[10px] uppercase px-2 py-0.5 flex items-center gap-1">
                      <Trophy size={11} /> Racha Oro
                    </Badge>
                    <span className="font-black text-xs text-amber-700 dark:text-amber-300">+20 PTS EXTRA</span>
                  </div>
                  <p className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 leading-snug">
                    5 días laborables de la semana marcando en anticipación buena (3 a 5 min antes o mejor).
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-gradient-to-r from-slate-100 via-slate-50 to-white p-3.5 dark:border-slate-700 dark:from-slate-800/60 dark:via-slate-800/30 dark:to-slate-900 shadow-xs">
                  <div className="flex items-center justify-between mb-1">
                    <Badge className="bg-slate-700 text-white font-black text-[10px] uppercase px-2 py-0.5 flex items-center gap-1">
                      <Zap size={11} /> Racha Plata
                    </Badge>
                    <span className="font-black text-xs text-slate-800 dark:text-slate-200">+10 PTS EXTRA</span>
                  </div>
                  <p className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 leading-snug">
                    5 días laborables de la semana sin ninguna tardanza (semana 100% puntual).
                  </p>
                </div>
              </div>

              {/* CONSEJO PRO */}
              <div className="rounded-2xl border border-blue-200/60 bg-blue-50/50 p-3 text-[11px] font-medium text-blue-900 dark:border-blue-900/30 dark:bg-blue-950/20 dark:text-blue-200 flex items-center gap-2">
                <Sparkles size={16} className="text-blue-500 shrink-0" />
                <span><strong>Tip:</strong> Mantener una racha durante el mes te dará bonos semanales acumulativos para liderar el ranking.</span>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
