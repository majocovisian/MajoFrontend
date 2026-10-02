// src/features/dashboard/components/control/modules/ModalsContainer.tsx
"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogClose,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  FileText,
  Receipt,
  Download,
  Plus,
  UploadCloud,
  Clock,
  LogIn,
  Coffee,
  Utensils,
  LogOut,
  XCircle,
  CheckCircle2,
} from "lucide-react";
import { MESES } from "@/features/dashboard/constants/dashboard.constants";
import type { UseAttendanceLogicReturn } from "../hooks/useAttendanceLogic";
import { honorariosService } from "@/features/honorarios/services/honorariosService";
import type { MiEstadoHonorarios } from "@/features/honorarios/services/honorariosService";
import type { DiaCalendario } from "@/types/asistencia.types";
import type { CalendarDayData } from "@/types/estadisticas.types";
import { FacturaEmpleadoModal } from "@/features/facturas/components/FacturaEmpleadoModal";
import { documentosService } from "@/features/documentos/services/documentosService";

interface ModalsContainerProps {
  showDocs: boolean;
  setShowDocs: (v: boolean) => void;
  showReceipts: boolean;
  setShowReceipts: (v: boolean) => void;
  selectedDayInfo: any;
  setSelectedDayInfo: (v: any) => void;
  showFactura: boolean;
  setShowFactura: (v: boolean) => void;
  logic: UseAttendanceLogicReturn;
}

// ─────────────────────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────────────────────

const estadoBadgeClasses: Record<string, string> = {
  puntual: "bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-600/30",
  tardanza: "bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-600/30",
  falta: "bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-600/30",
  justificado: "bg-purple-50 dark:bg-purple-950/50 text-purple-600 dark:text-purple-400 border-purple-200 dark:border-purple-600/30",
  justificado_pendiente: "bg-sky-50 dark:bg-sky-950/50 text-sky-600 dark:text-sky-400 border-sky-200 dark:border-sky-600/30",
  feriado: "bg-orange-50 dark:bg-orange-950/50 text-orange-600 dark:text-orange-400 border-orange-200 dark:border-orange-600/30",
  no_laborable: "bg-slate-100 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-600/30",
  semana_completa: "bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-600/30",
};

const estadoLabels: Record<string, string> = {
  puntual: "Puntual",
  tardanza: "Tardanza",
  falta: "Falta",
  justificado: "Justificado",
  justificado_pendiente: "Pendiente",
  feriado: "Feriado",
  no_laborable: "No Laborable",
  semana_completa: "Semana Completa",
};

const getEstadoLabel = (estado: string): string => {
  const limpio = estado?.trim() ?? "";
  return estadoLabels[limpio] || limpio;
};

const minutosEntreISO = (a?: string | null, b?: string | null): number | null => {
  if (!a || !b) return null;
  const ta = new Date(a).getTime();
  const tb = new Date(b).getTime();
  if (Number.isNaN(ta) || Number.isNaN(tb)) return null;
  return Math.floor((tb - ta) / 60000);
};

// ✅ "Ahora" en hora Perú (misma base que ActionPanelModule)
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

const getEstadoBadgeClass = (estado: string): string => {
  const limpio = estado?.trim() ?? "";
  return estadoBadgeClasses[limpio] || estadoBadgeClasses.falta;
};

// ─────────────────────────────────────────────────────────────
// COMPONENTE PRINCIPAL
// ─────────────────────────────────────────────────────────────

export function ModalsContainer({
  showDocs,
  setShowDocs,
  showReceipts,
  setShowReceipts,
  selectedDayInfo,
  setSelectedDayInfo,
  showFactura,
  setShowFactura,
  logic,
}: ModalsContainerProps) {
  const [documentsList, setDocumentsList] = useState<any[]>([]);
  const [newDocFile, setNewDocFile] = useState<File | null>(null);
  const [uploadingDocument, setUploadingDocument] = useState(false);
  const documentInputRef = useRef<HTMLInputElement>(null);

  const { registroActual, calendarioSemanal, calendarioMes, reporteHoy } = logic;

  useEffect(() => {
    const empleadoId = logic.user?.id_empleado ?? logic.user?.id;
    if (!showDocs || !empleadoId) return;
    documentosService.getDocumentosPorEmpleado(empleadoId)
      .then(setDocumentsList)
      .catch((error) => console.error("Error al cargar documentos del empleado:", error));
  }, [showDocs, logic.user?.id, logic.user?.id_empleado]);

  const handleDocumentUpload = async () => {
    if (!newDocFile || logic.userRole !== "supervisor") return;
    setUploadingDocument(true);
    try {
      const document = await documentosService.uploadDocumento({
        file: newDocFile,
        equipoId: "",
        area: "General",
        mes: "",
        descripcion: "",
        subidoPor: logic.selectedEmployee,
        subidoPorRol: "supervisor",
      });
      setDocumentsList((current) => [document, ...current]);
      setNewDocFile(null);
    } finally {
      setUploadingDocument(false);
    }
  };

  return (
    <>
      {/* MODAL DOCUMENTOS */}
      <Dialog open={showDocs} onOpenChange={setShowDocs}>
        <DialogContent
          className="bg-white dark:bg-[#151c2c] border border-slate-200 dark:border-[#243049] text-slate-900 dark:text-white rounded-2xl shadow-2xl p-6 overflow-y-auto overflow-x-hidden"
          style={{
            width: "min(640px, calc(100vw - 2rem))",
            maxWidth: "min(640px, calc(100vw - 2rem))",
            maxHeight: "85vh",
          }}
        >
          <DialogHeader className="border-b border-slate-200 dark:border-[#243049] pb-4 pr-8">
            <DialogTitle className="text-xl font-black text-sky-600 dark:text-[#00e5ff] flex items-center gap-2">
              <FileText size={24} /> Gestion de Documentos Personales
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Aqui puedes ver, descargar y cargar tus documentos y constancias
              de trabajo oficiales.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 my-4">
            <h4 className="text-xs font-black uppercase text-slate-500 dark:text-slate-400 tracking-wider">
              Mis Documentos Registrados ({documentsList.length})
            </h4>
            <div className="flex flex-col gap-2">
              {documentsList.map((doc) => (
                <div
                  key={doc.id}
                  className="flex items-center gap-3 bg-slate-50 dark:bg-[#0b0f19] border border-slate-200 dark:border-[#243049] rounded-lg p-3 hover:shadow-sm transition-shadow"
                >
                  <div className="p-2 bg-sky-100 dark:bg-sky-950/40 rounded-lg text-sky-600 dark:text-sky-400 shrink-0">
                    <FileText size={18} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-slate-800 dark:text-white truncate max-w-[280px] sm:max-w-[380px]" title={doc.nombre ?? doc.name ?? doc.nombre_archivo}>
                      {(() => {
                        const raw = doc.nombre ?? doc.name ?? doc.nombre_archivo ?? "";
                        return raw.length > 45 ? `${raw.slice(0, 45)}...` : raw;
                      })()}
                    </p>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 font-semibold truncate max-w-[280px] sm:max-w-[380px]">
                      {doc.categoria ?? doc.category ?? "Documento"} · {doc.tamano ?? doc.size ?? ""} · Subido el {doc.fecha ?? doc.date ?? ""}
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => {
                      const url = doc.url ?? doc.ruta_archivo;
                      if (url) window.open(url, "_blank", "noopener,noreferrer");
                    }}
                    className="shrink-0 text-slate-500 dark:text-slate-400 hover:text-sky-600 dark:hover:text-[#00e5ff] hover:bg-slate-100 dark:hover:bg-[#1a2336] h-8 w-8 rounded-lg cursor-pointer"
                    title="Descargar documento"
                  >
                    <Download size={16} />
                  </Button>
                </div>
              ))}
              {documentsList.length === 0 && (
                <div className="text-center py-6 text-slate-400 border border-dashed border-slate-200 dark:border-[#243049] rounded-lg">
                  <p className="text-xs font-semibold">
                    No tienes documentos registrados en este momento.
                  </p>
                </div>
              )}
            </div>
          </div>

          <Separator className="bg-slate-200 dark:bg-[#243049] my-2" />

          {logic.userRole === "supervisor" && (
            <div className="space-y-4">
              <h4 className="text-xs font-black uppercase text-slate-500 dark:text-slate-400 tracking-wider">
                Cargar nuevo documento
              </h4>
              <input
                ref={documentInputRef}
                type="file"
                className="hidden"
                onChange={(event) => setNewDocFile(event.target.files?.[0] ?? null)}
              />
              <button
                type="button"
                onClick={() => documentInputRef.current?.click()}
                className="w-full rounded-lg border border-dashed border-slate-200 dark:border-slate-700 p-4 text-center text-xs font-bold text-slate-500 dark:text-slate-400 hover:border-sky-500 dark:hover:border-sky-500"
              >
                <UploadCloud size={24} className="mx-auto mb-1 text-slate-400 dark:text-slate-500" />
                {newDocFile?.name ?? "Seleccionar archivo"}
              </button>
              <div className="flex justify-end gap-2 pt-2">
                <DialogClose asChild>
                  <Button
                    type="button"
                    variant="outline"
                    className="text-xs font-black uppercase tracking-wider rounded-lg h-9 px-4 border-slate-200 dark:border-[#243049] bg-white dark:bg-[#0b0f19] hover:bg-slate-100 dark:hover:bg-[#1e293b] cursor-pointer"
                  >
                    Cerrar
                  </Button>
                </DialogClose>
                <Button
                  type="button"
                  onClick={handleDocumentUpload}
                  disabled={!newDocFile || uploadingDocument}
                  className="text-xs font-black uppercase tracking-wider bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 text-white rounded-lg h-9 px-5 flex items-center gap-1.5 shadow-md shadow-sky-950/20 hover:scale-[1.02] transition-transform cursor-pointer"
                >
                  <Plus size={14} /> {uploadingDocument ? "Subiendo..." : "Subir documento"}
                </Button>
              </div>
            </div>
          )}
        </DialogContent> 
      </Dialog> 

      {/* MODAL RECIBOS POR HONORARIOS */}
      <Dialog open={showReceipts} onOpenChange={setShowReceipts}>
        <DialogContent
          className="bg-white dark:bg-[#151c2c] border border-slate-200 dark:border-[#243049] text-slate-900 dark:text-white rounded-2xl shadow-2xl p-6 overflow-hidden"
          style={{
            width: "min(580px, calc(100vw - 2rem))",
            maxWidth: "min(580px, calc(100vw - 2rem))",
          }}
        >
          <DialogHeader className="border-b border-slate-200 dark:border-[#243049] pb-4">
            <DialogTitle className="text-xl font-black text-violet-600 dark:text-[#c084fc] flex items-center gap-2">
              <Receipt size={24} /> Pago de Honorarios
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Sube tu recibo por honorarios del mes actual.
            </DialogDescription>
          </DialogHeader>
          <RecibosHonorariosEmpleadoContent />
        </DialogContent>
      </Dialog>

      {/* MODAL DETALLE DEL DIA */}
      <Dialog
        open={!!selectedDayInfo}
        onOpenChange={(open) => {
          if (!open) setSelectedDayInfo(null);
        }}
      >
        <DialogContent className="max-w-md bg-white dark:bg-[#151c2c] border border-slate-200 dark:border-[#243049] text-slate-900 dark:text-white rounded-xl shadow-2xl p-6">
          <DialogHeader className="border-b border-slate-200 dark:border-[#243049] pb-4">
            <DialogTitle className="text-xl font-black text-sky-600 dark:text-[#00e5ff] flex items-center gap-2 uppercase tracking-wider">
              <Clock size={22} />
              Registro {selectedDayInfo?.day} de{" "}
              {MESES.find((m) => m.value === String(Number(selectedDayInfo?.mes)))?.label ?? ""}
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-bold">
              {selectedDayInfo?.anio}
            </DialogDescription>
          </DialogHeader>
          <div className="mt-4 space-y-3">
            {(() => {
              if (!selectedDayInfo) return null;

              const diaMes: CalendarDayData | undefined = calendarioMes?.find(
                (d) => d.dia === Number(selectedDayInfo.day),
              );

              const diaData: DiaCalendario | undefined = calendarioSemanal?.find((item) => {
                const fecha = new Date(item.fecha);
                return (
                  fecha.getUTCDate() === selectedDayInfo.day &&
                  fecha.getUTCMonth() + 1 === Number(selectedDayInfo.mes) &&
                  fecha.getUTCFullYear() === Number(selectedDayInfo.anio)
                );
              });

              const reg = registroActual;
              const today = new Date();
              const isCurrentActiveDay =
                selectedDayInfo.day === today.getDate() &&
                Number(selectedDayInfo.mes) === today.getMonth() + 1 &&
                Number(selectedDayInfo.anio) === today.getFullYear();

              const formatTimestamp = (iso: string | null): string => {
                if (!iso) return "--:--";
                const match = iso.match(/T(\d{2}):(\d{2})/);
                if (!match) return "--:--";
                let hours = parseInt(match[1], 10);
                const minutes = match[2];
                const ampm = hours >= 12 ? "PM" : "AM";
                hours = hours % 12 || 12;
                return `${hours.toString().padStart(2, "0")}:${minutes} ${ampm}`;
              };

              const entrada = isCurrentActiveDay ? (reg?.entrada ?? null) : (diaMes?.entrada ?? null);
              const inicioBreak = isCurrentActiveDay ? (reg?.inicio_break ?? null) : (diaMes?.inicioBreak ?? null);
              const finBreak = isCurrentActiveDay ? (reg?.fin_break ?? null) : (diaMes?.finBreak ?? null);
              const inicioAlmuerzo = isCurrentActiveDay ? (reg?.inicio_almuerzo ?? null) : (diaMes?.inicioAlmuerzo ?? null);
              const finAlmuerzo = isCurrentActiveDay ? (reg?.fin_almuerzo ?? null) : (diaMes?.finAlmuerzo ?? null);
              const salida = isCurrentActiveDay ? (reg?.salida ?? null) : (diaMes?.salida ?? null);

              const jornadaConEntrada = !!entrada;
              const breakSinUso = jornadaConEntrada && !inicioBreak;
              const almuerzoSinUso = jornadaConEntrada && !inicioAlmuerzo;
              const banoSinUso =
                jornadaConEntrada &&
                (isCurrentActiveDay
                  ? (reporteHoy as any)?.bano_usado === false
                  : (diaMes as any)?.bano_usado === false);
              const jornadaIncompleta =
                !!entrada && !!salida && (breakSinUso || almuerzoSinUso || banoSinUso);

              const breakLimite = logic.limitesBreakAlmuerzo?.break_min ?? 15;
              const almuerzoLimite = logic.limitesBreakAlmuerzo?.almuerzo_min ?? 40;
              const breakDur = minutosEntreISO(inicioBreak, finBreak);
              const breakATiempo = breakDur !== null && breakDur <= breakLimite;
              const almuerzoDur = minutosEntreISO(inicioAlmuerzo, finAlmuerzo);
              const almuerzoATiempo = almuerzoDur !== null && almuerzoDur <= almuerzoLimite;

              const minutosTardanza = diaMes
                ? (diaMes.minutosTardanza ?? 0)
                : isCurrentActiveDay
                  ? (reporteHoy?.tardanza_minutos ?? 0)
                  : 0;

              const excesoBano = diaMes
                ? (diaMes.exceso_bano ?? 0)
                : isCurrentActiveDay
                  ? (reporteHoy?.exceso_bano ?? 0)
                  : 0;

              const excesoBreak = diaMes
                ? (diaMes.exceso_break ?? 0)
                : isCurrentActiveDay
                  ? (reporteHoy?.exceso_break ?? 0)
                  : 0;

              const excesoAlmuerzo = diaMes
                ? (diaMes.exceso_almuerzo ?? 0)
                : isCurrentActiveDay
                  ? (reporteHoy?.exceso_almuerzo ?? 0)
                  : 0;

              const fmtHM = (min: number) =>
                `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;

              // ✅✅ HORAS EXTRAS: SOLO con entrada propia y decisión propia (por empleado)
              const empIdModal = String(
                (logic as any).user?.id ?? (logic as any).user?.id_empleado ?? "0",
              );
              const fechaKeyModal = new Date(ahoraPeruMs()).toISOString().slice(0, 10);

              let horasExtrasMin = isCurrentActiveDay
                ? ((reporteHoy as any)?.horas_extras_minutos ?? 0)
                : ((diaMes as any)?.horas_extras_minutos ?? (diaMes as any)?.horasExtras ?? 0);

              // ✅✅ En vivo: HOY, CON ENTRADA, sin salida y decisión PROPIA "si"
              if (isCurrentActiveDay && !!entrada && !salida && horasExtrasMin <= 0) {
                const decision = localStorage.getItem(`extras_${fechaKeyModal}_${empIdModal}`);
                const inicioRaw = localStorage.getItem(`inicioextras_${fechaKeyModal}_${empIdModal}`);
                if (decision === "si" && inicioRaw) {
                  horasExtrasMin = Math.max(
                    0,
                    Math.floor((ahoraPeruMs() - Number(inicioRaw)) / 60000),
                  );
                }
              }

              const estadoParaBadge = diaMes?.estado ?? diaData?.estado;

              const tieneAlgunaMarca =
                !!entrada ||
                !!inicioBreak ||
                !!finBreak ||
                !!inicioAlmuerzo ||
                !!finAlmuerzo ||
                !!salida;

              if (
                !tieneAlgunaMarca &&
                !estadoParaBadge &&
                minutosTardanza === 0 &&
                excesoBano === 0
              ) {
                return (
                  <div className="flex flex-col items-center justify-center py-8 gap-3 text-center">
                    <XCircle size={36} className="text-slate-300 dark:text-slate-600" />
                    <p className="text-sm font-bold text-slate-400 dark:text-slate-500">
                      Sin registros para este dia
                    </p>
                    <p className="text-[11px] text-slate-400 dark:text-slate-600">
                      El colaborador no marco asistencia.
                    </p>
                  </div>
                );
              }

              const filasBase: {
                label: string;
                icon: React.ReactNode;
                iso: string | null;
                tone?: "ok" | "late";
                sinUso?: boolean;
              }[] = [
                  { label: "Entrada", icon: <LogIn size={15} className="text-emerald-500" />, iso: entrada },
                  { label: "Inicio Break", icon: <Coffee size={15} className="text-amber-500" />, iso: inicioBreak, sinUso: breakSinUso },
                  { label: "Fin Break", icon: <Coffee size={15} className="text-amber-400" />, iso: finBreak, tone: finBreak ? (breakATiempo ? "ok" : "late") : undefined, sinUso: breakSinUso },
                  { label: "Inicio Almuerzo", icon: <Utensils size={15} className="text-orange-500" />, iso: inicioAlmuerzo, sinUso: almuerzoSinUso },
                  { label: "Fin Almuerzo", icon: <Utensils size={15} className="text-orange-400" />, iso: finAlmuerzo, tone: finAlmuerzo ? (almuerzoATiempo ? "ok" : "late") : undefined, sinUso: almuerzoSinUso },
                  { label: "Salida", icon: <LogOut size={15} className="text-rose-500" />, iso: salida },
                ];

              const filasExtra: {
                label: string;
                icon: React.ReactNode;
                value: string;
                color: string;
              }[] = [];

              if (minutosTardanza > 0) {
                filasExtra.push({
                  label: "Tardanza",
                  icon: <Clock size={15} />,
                  value: `${minutosTardanza} min`,
                  color: "text-amber-600 dark:text-amber-400",
                });
              }
              if (excesoBreak > 0) {
                filasExtra.push({
                  label: "Exceso Break",
                  icon: <Coffee size={15} />,
                  value: `${excesoBreak} min`,
                  color: "text-amber-600 dark:text-amber-400",
                });
              }
              if (excesoAlmuerzo > 0) {
                filasExtra.push({
                  label: "Exceso Almuerzo",
                  icon: <Utensils size={15} />,
                  value: `${excesoAlmuerzo} min`,
                  color: "text-amber-600 dark:text-amber-400",
                });
              }
              if (horasExtrasMin > 0) {
                filasExtra.push({
                  label: "Horas Extras",
                  icon: <Clock size={15} />,
                  value: fmtHM(horasExtrasMin),
                  color: "text-indigo-600 dark:text-indigo-400",
                });
              }
              if (excesoBano > 0) {
                filasExtra.push({
                  label: "Exceso Baño",
                  icon: <Coffee size={15} />,
                  value: `${excesoBano} min`,
                  color: "text-rose-600 dark:text-rose-400",
                });
              }

              return (
                <div className="flex flex-col gap-2">
                  {estadoParaBadge && estadoParaBadge !== "no_laborable" && (
                    <div
                      className={`text-[9px] font-black uppercase tracking-widest px-3 py-1.5 rounded-full border w-fit mb-1 ${getEstadoBadgeClass(estadoParaBadge)}`}
                    >
                      Estado: {getEstadoLabel(estadoParaBadge)}
                    </div>
                  )}
                  {jornadaIncompleta && (
                    <div className="text-[9px] font-black uppercase tracking-widest px-3 py-1.5 rounded-full border w-fit mb-1 bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-700/40">
                      ⚠️ Jornada cerrada sin pausas usadas
                    </div>
                  )}
                  {filasBase.map((r, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between bg-slate-50 dark:bg-[#0b0f19] border border-slate-200 dark:border-[#243049] rounded-lg px-4 py-2.5"
                    >
                      <div className="flex items-center gap-2.5">
                        {r.icon}
                        <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
                          {r.label}
                        </span>
                      </div>
                      <span
                        className={`text-xs font-black font-mono tabular-nums ${r.tone === "ok"
                          ? "text-emerald-600 dark:text-emerald-400"
                          : r.tone === "late"
                            ? "text-red-600 dark:text-red-400"
                            : r.iso
                              ? "text-slate-800 dark:text-white"
                              : "text-slate-400 dark:text-slate-500"
                          }`}
                      >
                        {!r.iso && r.sinUso ? (
                          <span className="text-[9px] font-black uppercase tracking-widest bg-slate-100 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-600/40 px-2 py-0.5 rounded-full">
                            Sin uso
                          </span>
                        ) : (
                          formatTimestamp(r.iso)
                        )}
                      </span>
                    </div>
                  ))}
                  {filasExtra.map((r, i) => (
                    <div
                      key={`extra-${i}`}
                      className="flex items-center justify-between bg-slate-50 dark:bg-[#0b0f19] border border-slate-200 dark:border-[#243049] rounded-lg px-4 py-2.5"
                    >
                      <div className={`flex items-center gap-2.5 ${r.color}`}>
                        {r.icon}
                        <span className="text-xs font-bold">{r.label}</span>
                      </div>
                      <span className={`text-xs font-black font-mono tabular-nums ${r.color}`}>
                        {r.value}
                      </span>
                    </div>
                  ))}
                </div>
              );
            })()}
          </div>
          <div className="flex justify-end mt-5 pt-4 border-t border-slate-200 dark:border-[#243049]">
            <DialogClose asChild>
              <Button
                type="button"
                variant="outline"
                className="text-xs font-black uppercase tracking-wider rounded-lg h-9 px-5 border-slate-200 dark:border-[#243049] bg-white dark:bg-[#0b0f19] hover:bg-slate-100 dark:hover:bg-[#1e293b] cursor-pointer"
              >
                Cerrar
              </Button>
            </DialogClose>
          </div>
        </DialogContent>
      </Dialog>

      {/* MODAL VER FACTURA (empleado) */}
      <FacturaEmpleadoModal open={showFactura} onOpenChange={setShowFactura} />
    </>
  );
}

// ─────────────────────────────────────────────────────────────
// COMPONENTE INTERNO: RECIBOS HONORARIOS
// ─────────────────────────────────────────────────────────────

function RecibosHonorariosEmpleadoContent() {
  const [estado, setEstado] = React.useState<MiEstadoHonorarios | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const [isUploading, setIsUploading] = React.useState(false);
  const [uploadMessage, setUploadMessage] = React.useState<string | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    async function load() {
      try {
        setIsLoading(true);
        const miEstado = await honorariosService.getMiEstado();
        setEstado(miEstado);
      } catch (error) {
        console.error("Error cargando honorarios:", error);
      } finally {
        setIsLoading(false);
      }
    }
    load();
  }, []);

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0 || !estado) return;

    const archivosArray = Array.from(files);
    const tienePdf = archivosArray.some((f) => f.type === "application/pdf");

    if (!tienePdf) {
      setUploadMessage("Debes incluir un archivo PDF");
      event.target.value = "";
      return;
    }

    try {
      setIsUploading(true);
      setUploadMessage(null);

      const resultado = await honorariosService.subirRecibo(
        archivosArray,
        estado.mesActual,
        estado.anioActual,
      );

      setUploadMessage((resultado as any)?.mensaje || "Recibo subido correctamente");

      const nuevoEstado = await honorariosService.getMiEstado();
      setEstado(nuevoEstado);
    } catch (error: any) {
      const msg = error?.response?.data?.message || "Error al subir el recibo";
      setUploadMessage(msg);
    } finally {
      setIsUploading(false);
      event.target.value = "";
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-12 gap-3">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-violet-500 border-t-transparent" />
        <p className="text-xs font-bold text-slate-400">Cargando...</p>
      </div>
    );
  }

  if (!estado) {
    return (
      <div className="py-8 text-center">
        <p className="text-sm font-bold text-red-500 dark:text-red-400">Error al cargar la informacion</p>
      </div>
    );
  }

  return (
    <div className="my-4 w-full max-w-full space-y-4">
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,image/*"
        multiple
        className="hidden"
        onChange={handleFileSelect}
      />

      <div
        className={`rounded-xl border p-4 ${estado.yaEnvio
          ? "border-emerald-200 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950/30"
          : "border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/30"
          }`}
      >
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
              Mes actual
            </p>
            <p className="text-lg font-black text-slate-900 dark:text-white">
              {estado.mesNombre} {estado.anioActual}
            </p>
          </div>
          <div
            className={`rounded-full px-3 py-1 text-[10px] font-black uppercase ${estado.yaEnvio
              ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-400"
              : "bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-400"
              }`}
          >
            {estado.yaEnvio ? "Enviado" : "Pendiente"}
          </div>
        </div>

        {estado.yaEnvio && estado.recibo && (
          <div className="mt-3 flex items-center justify-between gap-3 rounded-lg bg-white/60 dark:bg-slate-900/40 p-3">
            <div className="flex min-w-0 flex-1 items-center gap-2">
              <FileText size={16} className="shrink-0 text-violet-500" />
              <div className="min-w-0">
                <p className="break-all text-xs font-bold text-slate-800 dark:text-white">
                  {estado.recibo.nombreArchivo || "Recibo enviado"}
                </p>
                <p className="text-[10px] text-slate-500 dark:text-slate-400">
                  Enviado el {estado.recibo.fecha}
                </p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => honorariosService.descargarRecibo(estado.recibo!.id)}
              className="h-8 w-8 shrink-0 rounded-lg text-slate-500 dark:text-slate-400 hover:text-violet-600 dark:hover:text-violet-400"
              title="Descargar mi recibo"
            >
              <Download size={15} />
            </Button>
          </div>
        )}
      </div>

      {estado.puedeSubir ? (
        <div className="space-y-3">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            className="w-full rounded-xl border-2 border-dashed border-violet-300 dark:border-violet-700 bg-violet-50/50 dark:bg-violet-950/20 p-6 text-center transition-all hover:border-violet-500 hover:bg-violet-100/50 dark:hover:bg-violet-950/40 disabled:opacity-50 cursor-pointer"
          >
            {isUploading ? (
              <div className="flex flex-col items-center gap-2">
                <div className="h-6 w-6 animate-spin rounded-full border-2 border-violet-500 border-t-transparent" />
                <p className="text-xs font-black text-violet-600 uppercase">Subiendo...</p>
              </div>
            ) : (
              <>
                <UploadCloud size={28} className="mx-auto text-violet-400 mb-2" />
                <p className="text-xs font-black text-violet-600 dark:text-violet-400 uppercase">
                  Suba su recibo de honorarios
                </p>
                <p className="text-[10px] text-slate-400 mt-1">
                  Recuerde que tiene una oportunidad por mes para subir su recibo.
                </p>
              </>
            )}
          </button>

          {uploadMessage && (
            <p
              className={`text-xs font-bold text-center ${uploadMessage.startsWith("✅") || uploadMessage === "Recibo subido correctamente"
                ? "text-emerald-600 dark:text-emerald-400"
                : "text-red-500 dark:text-red-400"
                }`}
            >
              {uploadMessage}
            </p>
          )}
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 dark:border-[#243049] bg-slate-50 dark:bg-[#0b0f19] p-4 text-center">
          <CheckCircle2 size={24} className="mx-auto text-emerald-500 mb-2" />
          <p className="text-xs font-black text-slate-600 dark:text-slate-300 uppercase">
            Ya enviaste tu recibo de {estado.mesNombre}
          </p>
          <p className="text-[10px] text-slate-400 mt-1">
            El boton se habilitara el 1 del proximo mes.
          </p>
        </div>
      )}

      <div className="flex justify-end pt-2">
        <DialogClose asChild>
          <Button
            type="button"
            variant="outline"
            className="text-xs font-black uppercase tracking-wider rounded-lg h-9 px-4 border-slate-200 dark:border-[#243049] bg-white dark:bg-[#0b0f19] hover:bg-slate-100 dark:hover:bg-[#1e293b] cursor-pointer"
          >
            Cerrar
          </Button>
        </DialogClose>
      </div>
    </div>
  );
}