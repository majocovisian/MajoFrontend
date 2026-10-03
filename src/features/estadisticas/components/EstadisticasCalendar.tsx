import * as React from "react";
import { useState, useEffect, useMemo } from "react";
import {
  Pencil,
  Clock,
  Coffee,
  LogOut,
  CheckCircle2,
  XCircle,
  FileText,
  Loader2,
  Utensils,
  FileCheck2,
  CalendarDays,
  Briefcase,
  UserRound,
  MessageSquareText,
  Trash2,
  Snowflake,
  CalendarClock,
  CalendarX2,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { JustificacionForm } from "./JustificacionForm";
import { SeleccionarDiasModal } from "./SeleccionarDiasModal";
import type { JustificacionFormData } from "./JustificacionForm";
import { justificacionesService } from "@/features/justificaciones/services/justificacionesService";
import { useJustificacionesSocket } from "@/features/justificaciones/hooks/useJustificacionesSocket";
import { estadisticasService } from "@/features/estadisticas/services/estadisticasService";
import { SOCKET_URL } from "@/lib/config";
import type { FeriadoInfo } from "@/types/estadisticas.types";

type EstiloEstado = {
  hex: string;
  bgOpacity: number;
  borderOpacity: number;
  bg: string;
  text: string;
};

const ESTILOS_ESTADO: Record<string, EstiloEstado> = {
  puntual: {
    hex: "#16a34a", // green-600
    bgOpacity: 0.22,
    borderOpacity: 0.5,
    bg: "bg-green-50 border-green-200 dark:bg-green-900/20 dark:border-green-800",
    text: "text-green-900 dark:text-green-300",
  },
  tardanza: {
    hex: "#d97706", // amber-600
    bgOpacity: 0.22,
    borderOpacity: 0.5,
    bg: "bg-amber-50 border-amber-200 dark:bg-amber-900/20 dark:border-amber-800",
    text: "text-amber-900 dark:text-amber-300",
  },
  falta: {
    hex: "#dc2626", // red-600
    bgOpacity: 0.22,
    borderOpacity: 0.5,
    bg: "bg-red-50 border-red-200 dark:bg-red-900/20 dark:border-red-800",
    text: "text-red-900 dark:text-red-300",
  },
  justificado: {
    hex: "#9333ea", // purple-600
    bgOpacity: 0.22,
    borderOpacity: 0.5,
    bg: "bg-purple-50 border-purple-200 dark:bg-purple-900/20 dark:border-purple-800",
    text: "text-purple-900 dark:text-purple-300",
  },
  pendiente: {
    hex: "#92400e", // amber-800 (marrón)
    bgOpacity: 0.22,
    borderOpacity: 0.5,
    bg: "bg-amber-100 border-amber-200 dark:bg-amber-950/30 dark:border-amber-800",
    text: "text-amber-900 dark:text-amber-300",
  },
  feriado: {
    hex: "#0284c7", // sky-600
    bgOpacity: 0.22,
    borderOpacity: 0.5,
    bg: "bg-sky-50 border-sky-200 dark:bg-sky-900/20 dark:border-sky-800",
    text: "text-sky-900 dark:text-sky-300",
  },
  jornada_parcial: {
    hex: "#0891b2", // cyan-600
    bgOpacity: 0.22,
    borderOpacity: 0.5,
    bg: "bg-cyan-50 border-cyan-200 dark:bg-cyan-900/20 dark:border-cyan-800",
    text: "text-cyan-900 dark:text-cyan-300",
  },
};

const ESTILO_LIBRE: EstiloEstado = {
  hex: "#64748b", // slate-500
  bgOpacity: 0.1,
  borderOpacity: 0.3,
  bg: "bg-slate-50 border-slate-200 dark:bg-slate-900/20 dark:border-slate-800",
  text: "text-slate-600 dark:text-slate-300",
};

const ESTILO_FUTURO: EstiloEstado = {
  hex: "#94a3b8", // slate-400
  bgOpacity: 0.03,
  borderOpacity: 0.1,
  bg: "bg-slate-50 border-slate-200 dark:bg-slate-900/10 dark:border-slate-700",
  text: "text-slate-300 dark:text-slate-600",
};

// Convierte "#rrggbb" + opacidad a "rgba(r, g, b, a)"
const hexToRgba = (hex: string, opacity: number): string => {
  const sanitized = hex.replace("#", "");
  const r = parseInt(sanitized.substring(0, 2), 16);
  const g = parseInt(sanitized.substring(2, 4), 16);
  const b = parseInt(sanitized.substring(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${opacity})`;
};

const ESTILO_NO_LABORABLE_OK: EstiloEstado = ESTILOS_ESTADO.puntual;
const ESTILO_NO_LABORABLE_FALTA: EstiloEstado = ESTILOS_ESTADO.falta;

// Días "no laborables" (fines de semana, etc.) se pintan en verde si nadie
// faltó esa semana laboral, o en rojo si hubo alguna falta esa semana.
const evaluarNoLaborable = (info: any, allData: any[]): EstiloEstado => {
  if (!info?.semanaISO) return ESTILO_LIBRE;

  const diasDeLaSemana = allData.filter(
    (d: any) => d.semanaISO === info.semanaISO,
  );

  const huboFalta = diasDeLaSemana.some(
    (d: any) =>
      d.esLaborable &&
      !d.esFuturo &&
      d.estado === "falta",
  );

  return huboFalta ? ESTILO_NO_LABORABLE_FALTA : ESTILO_NO_LABORABLE_OK;
};

const getEstiloDia = (
  estado: string,
  esFuturo: boolean | undefined,
  info?: any,
  allData?: any[],
): EstiloEstado => {
  if (esFuturo) return ESTILO_FUTURO;
  if (estado === "no_laborable") return evaluarNoLaborable(info, allData ?? []);
  return ESTILOS_ESTADO[estado] ?? ESTILO_LIBRE;
};

interface JustificacionDetalle {
  estado: "aprobado" | "pendiente" | "rechazado";
  tipo: string;
  motivo: string;
  comentario_admin: string | null;
  fecha_inicio: string;
  fecha_fin: string;
}

interface DiaCalendario {
  dia: number;
  estado:
  | "libre"
  | "puntual"
  | "tardanza"
  | "falta"
  | "justificado"
  | "pendiente"
  | "feriado"
  | "no_laborable"
  | "jornada_parcial";
  registroId: string | null;
  minutosTardanza: number;
  entrada: string | null;
  inicioBreak: string | null;
  finBreak: string | null;
  inicioAlmuerzo: string | null;
  finAlmuerzo: string | null;
  salida: string | null;
  justificacionDetalle?: JustificacionDetalle | null;
  feriado?: FeriadoInfo | null;
  exceso_bano?: number;
  esLaborable?: boolean;
  esFuturo?: boolean;
  sinHorario?: boolean;
  horarioId?: string | null;
  horarioNombre?: string | null;
  editableMasivo?: boolean;
  motivoBloqueoMasivo?: string | null;
  horarioProgramado?: {
    entrada: string | null;
    salida: string | null;
    horario: string | null;
  } | null;
  semanaISO?: number;
}

interface Props {
  filtros: { mes: string; anio: string; empleadoId: string };
  data: DiaCalendario[];
  role: string;
  onRegistroActualizado: () => void;
}

const DIAS_SEMANA = [
  "DOMINGO",
  "LUNES",
  "MARTES",
  "MIERCOLES",
  "JUEVES",
  "VIERNES",
  "SABADO",
];

const formatTime = (dateString: string | null) => {
  if (!dateString) return "--:--";
  const match = dateString.match(/T(\d{2}):(\d{2})/);
  if (!match) return "--:--";
  let hours = parseInt(match[1], 10);
  const minutes = match[2];
  const ampm = hours >= 12 ? "PM" : "AM";
  hours = hours % 12 || 12;
  return `${hours.toString().padStart(2, "0")}:${minutes} ${ampm}`;
};

const toInputTime = (dateString: string | null) => {
  if (!dateString) return "";
  const match = dateString.match(/T(\d{2}):(\d{2})/);
  if (!match) return "";
  return `${match[1]}:${match[2]}`;
};

const aFechaKey = (anio: string, mes: string, dia: number): string =>
  `${anio}-${mes.padStart(2, "0")}-${String(dia).padStart(2, "0")}`;

function FilaTiempo({
  icono,
  label,
  valor,
}: {
  icono: React.ReactNode;
  label: string;
  valor: string | null;
}) {
  return (
    <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700">
      <span className="text-slate-500 dark:text-slate-400 text-sm font-semibold flex items-center gap-2">
        {icono} {label}
      </span>
      <span className="font-black text-slate-700 dark:text-slate-200 tabular-nums">
        {formatTime(valor)}
      </span>
    </div>
  );
}

export function EstadisticasCalendar({
  filtros,
  data,
  role,
  onRegistroActualizado,
}: Props) {
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isJustificarModalOpen, setIsJustificarModalOpen] = useState(false);
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [savingJustificacion, setSavingJustificacion] = useState(false);
  const [isJustificacionDetalleOpen, setIsJustificacionDetalleOpen] =
    useState(false);
  const [selectedJustificacionDetalle, setSelectedJustificacionDetalle] =
    useState<JustificacionDetalle | null>(null);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [editEntrada, setEditEntrada] = useState("");
  const [editInicioBreak, setEditInicioBreak] = useState("");
  const [editFinBreak, setEditFinBreak] = useState("");
  const [editInicioAlmuerzo, setEditInicioAlmuerzo] = useState("");
  const [editFinAlmuerzo, setEditFinAlmuerzo] = useState("");
  const [editSalida, setEditSalida] = useState("");
  const [justificacionData, setJustificacionData] =
    useState<JustificacionFormData | null>(null);

  // ── MODO EDICIÓN MASIVA ──────────────────────────────────────────────────
  const [modoMasivo, setModoMasivo] = useState(false);
  const [savingMasivo, setSavingMasivo] = useState(false);
  // Record<dia (number), { entrada: string; salida: string }>
  const [horasMasivas, setHorasMasivas] = useState<
    Record<number, { entrada: string; salida: string }>
  >({});

  // ── MODAL PARA ELEGIR DÍAS Y APLICAR HORARIO ─────────────────────────────
  const [isSeleccionDiasOpen, setIsSeleccionDiasOpen] = useState(false);
  const [mensajeAplicado, setMensajeAplicado] = useState<string | null>(null);

  /** Entra o sale del modo masivo. Al entrar inicializa con valores actuales. */
  const handleToggleMasivo = () => {
    if (modoMasivo) {
      // Cancelar: salir sin guardar
      setModoMasivo(false);
      setHorasMasivas({});
      return;
    }
    // Inicializar con los valores actuales de cada día no futuro (incluyendo faltas sin registro)
    const inicial: Record<number, { entrada: string; salida: string }> = {};
    data.forEach((d) => {
      if (!d.esFuturo) {
        inicial[d.dia] = {
          entrada: toInputTime(d.entrada),
          salida: toInputTime(d.salida),
        };
      }
    });
    setHorasMasivas(inicial);
    setMensajeAplicado(null);
    setModoMasivo(true);
  };

  /**
   * Aplica la hora de entrada y/o salida a los días elegidos en el modal.
   * Solo rellena los campos del modo masivo: nada se guarda hasta pulsar
   * "Guardar horas masivas".
   */
  const handleAplicarDias = (dias: number[], entrada: string, salida: string) => {
    setHorasMasivas((prev) => {
      const next = { ...prev };
      for (const dia of dias) {
        const actual = next[dia] ?? { entrada: "", salida: "" };
        next[dia] = {
          entrada: entrada || actual.entrada,
          salida: salida || actual.salida,
        };
      }
      return next;
    });
    setIsSeleccionDiasOpen(false);
    setMensajeAplicado(
      `Se aplicó el horario a ${dias.length} día(s). Revisa el calendario y pulsa «Guardar horas masivas» para confirmar.`,
    );
  };

  /** Guarda todos los días modificados en paralelo. */
  const handleSaveMasivo = async () => {
    setSavingMasivo(true);
    try {
      // ✅ Validación de horas obligatorias en edición masiva
      for (const d of data) {
        if (d.esFuturo) continue;
        const editado = horasMasivas[d.dia];
        if (!editado) continue;

        const entradaOrig = toInputTime(d.entrada);
        const salidaOrig = toInputTime(d.salida);
        const fueEditado =
          editado.entrada !== entradaOrig || editado.salida !== salidaOrig;

        if (fueEditado) {
          const tieneEntrada = !!editado.entrada;
          const tieneSalida = !!editado.salida;
          if (!d.registroId && !tieneEntrada && tieneSalida) {
            alert(
              `En el día ${d.dia} no hay marcación: debe colocar también la hora de entrada.`,
            );
            setSavingMasivo(false);
            return;
          }
          if (tieneEntrada && tieneSalida && editado.salida <= editado.entrada) {
            alert(
              `En el día ${d.dia}, la hora de salida debe ser posterior a la de entrada.`,
            );
            setSavingMasivo(false);
            return;
          }
        }
      }

      const promesas: Promise<any>[] = [];
      data.forEach((d) => {
        if (d.esFuturo) return;
        const editado = horasMasivas[d.dia];
        if (!editado) return;
        const fechaBase = aFechaKey(filtros.anio, filtros.mes, d.dia);
        const payload: any = {};
        const entradaOrig = toInputTime(d.entrada);
        const salidaOrig = toInputTime(d.salida);
        if (editado.entrada !== entradaOrig) {
          if (editado.entrada) {
            payload.entrada = `${fechaBase}T${editado.entrada}:00`;
          }
        }
        if (editado.salida !== salidaOrig) {
          if (editado.salida) {
            payload.salida = `${fechaBase}T${editado.salida}:00`;
          }
        }
        if (payload.entrada || payload.salida) {
          if (d.registroId) {
            promesas.push(
              estadisticasService.actualizarRegistro(d.registroId, payload),
            );
          } else {
            payload.id_empleado = filtros.empleadoId;
            payload.fecha = fechaBase;
            promesas.push(
              estadisticasService.actualizarRegistro("0", payload),
            );
          }
        }
      });
      if (promesas.length === 0) {
        setModoMasivo(false);
        setHorasMasivas({});
        return;
      }
      await Promise.all(promesas);
      onRegistroActualizado();
      setModoMasivo(false);
      setHorasMasivas({});
    } catch (error: any) {
      alert(error?.response?.data?.message || "Error al guardar horas masivas");
    } finally {
      setSavingMasivo(false);
    }
  };

  // Socket de Justificaciones (usando instancia persistente compartida)
  useJustificacionesSocket(onRegistroActualizado);

  const monthLabel = new Date(
    Number(filtros.anio),
    Number(filtros.mes) - 1,
    1,
  ).toLocaleDateString("es-PE", { month: "long" });
  const daysInMonth = new Date(
    Number(filtros.anio),
    Number(filtros.mes),
    0,
  ).getDate();
  const firstWeekday = new Date(
    Number(filtros.anio),
    Number(filtros.mes) - 1,
    1,
  ).getDay();

  const getEstadoLabel = (estado: string) => {
    const labels: Record<string, string> = {
      puntual: "PUNTUAL",
      tardanza: "TARDANZA",
      falta: "FALTA",
      justificado: "JUSTIFICADO",
      pendiente: "PENDIENTE",
      feriado: "FERIADO",
      no_laborable: "NO LABORABLE",
      libre: "SIN MARCAR",
      jornada_parcial: "½ JORNADA",
    };
    return labels[estado] || estado.toUpperCase();
  };

  const infoSelected = data.find((d) => d.dia === selectedDay) ?? null;
  const puedeJustificar =
    !!infoSelected &&
    (infoSelected.estado === "falta" || infoSelected.estado === "tardanza");

  const hayCambios =
    editEntrada !== toInputTime(infoSelected?.entrada ?? null) ||
    editInicioBreak !== toInputTime(infoSelected?.inicioBreak ?? null) ||
    editFinBreak !== toInputTime(infoSelected?.finBreak ?? null) ||
    editInicioAlmuerzo !== toInputTime(infoSelected?.inicioAlmuerzo ?? null) ||
    editFinAlmuerzo !== toInputTime(infoSelected?.finAlmuerzo ?? null) ||
    editSalida !== toInputTime(infoSelected?.salida ?? null);

  const handleOpenDetails = (dayNumber: number) => {
    const info = data.find((d) => d.dia === dayNumber);
    if (!info || info.esFuturo) return;
    if (!info.registroId && info.estado === "libre" && !info.feriado) return;
    setSelectedDay(dayNumber);
    setIsDetailModalOpen(true);
  };

  const handleOpenEdit = (e: React.MouseEvent, dayNumber: number) => {
    e.stopPropagation();
    const info = data.find((d) => d.dia === dayNumber);
    if (!info || !info.registroId) return;
    setSelectedDay(dayNumber);
    setEditEntrada(toInputTime(info.entrada));
    setEditInicioBreak(toInputTime(info.inicioBreak));
    setEditFinBreak(toInputTime(info.finBreak));
    setEditInicioAlmuerzo(toInputTime(info.inicioAlmuerzo));
    setEditFinAlmuerzo(toInputTime(info.finAlmuerzo));
    setEditSalida(toInputTime(info.salida));
    setIsEditModalOpen(true);
  };

  const handleOpenDelete = (e: React.MouseEvent, dayNumber: number) => {
    e.stopPropagation();
    const info = data.find((d) => d.dia === dayNumber);
    if (!info || !info.registroId) return;
    setSelectedDay(dayNumber);
    setIsDeleteConfirmOpen(true);
  };

  const handleDelete = async () => {
    if (!selectedDay || !infoSelected?.registroId) return;
    setDeleting(true);
    try {
      await estadisticasService.eliminarRegistro(infoSelected.registroId);
      setIsDeleteConfirmOpen(false);
      setIsDetailModalOpen(false);
      onRegistroActualizado();
    } catch (error: any) {
      alert(error.response?.data?.message || "Error al eliminar registro");
    } finally {
      setDeleting(false);
    }
  };

  const handleOpenJustificar = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (!selectedDay) return;
    const fechaDia = aFechaKey(filtros.anio, filtros.mes, selectedDay);
    setJustificacionData({
      tipo_justificacion: "",
      fecha_inicio: fechaDia,
      fecha_fin: fechaDia,
      motivo: "",
      archivo: null,
    });
    setIsJustificarModalOpen(true);
  };

  const handleOpenJustificacionDetalle = (
    e: React.MouseEvent,
    detalle: JustificacionDetalle,
  ) => {
    e.stopPropagation();
    setSelectedJustificacionDetalle(detalle);
    setIsJustificacionDetalleOpen(true);
  };

  const handleEnviarJustificacion = async () => {
    if (!justificacionData || !selectedDay) return;
    if (
      !justificacionData.tipo_justificacion ||
      !justificacionData.motivo.trim()
    ) {
      alert("Completa todos los campos obligatorios");
      return;
    }
    setSavingJustificacion(true);
    try {
      await justificacionesService.crearJustificacion({
        id_empleado: filtros.empleadoId,
        ...justificacionData,
      });
      setIsJustificarModalOpen(false);
      setIsDetailModalOpen(false);
      onRegistroActualizado();
    } catch (error: any) {
      alert(
        error.response?.data?.message || "Error al enviar la justificación",
      );
    } finally {
      setSavingJustificacion(false);
    }
  };

  const handleSave = async () => {
    if (!selectedDay || !infoSelected?.registroId) return;
    const payload: any = {};
    const fechaBase = aFechaKey(filtros.anio, filtros.mes, selectedDay);
    const originales = {
      entrada: toInputTime(infoSelected.entrada),
      inicio_break: toInputTime(infoSelected.inicioBreak),
      fin_break: toInputTime(infoSelected.finBreak),
      inicio_almuerzo: toInputTime(infoSelected.inicioAlmuerzo),
      fin_almuerzo: toInputTime(infoSelected.finAlmuerzo),
      salida: toInputTime(infoSelected.salida),
    };
    const agregarSiCambio = (
      campo: keyof typeof originales,
      valorEditado: string,
    ) => {
      if (valorEditado && valorEditado !== originales[campo]) {
        payload[campo] = `${fechaBase}T${valorEditado}:00`;
      }
    };
    agregarSiCambio("entrada", editEntrada);
    agregarSiCambio("inicio_break", editInicioBreak);
    agregarSiCambio("fin_break", editFinBreak);
    agregarSiCambio("inicio_almuerzo", editInicioAlmuerzo);
    agregarSiCambio("fin_almuerzo", editFinAlmuerzo);
    agregarSiCambio("salida", editSalida);

    if (Object.keys(payload).length === 0) {
      setIsEditModalOpen(false);
      return;
    }

    setSaving(true);
    try {
      await estadisticasService.actualizarRegistro(
        infoSelected.registroId,
        payload,
      );
      setIsEditModalOpen(false);
      onRegistroActualizado();
    } catch (error: any) {
      alert(error.response?.data?.message || "Error al guardar cambios");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col flex-1 min-h-105">
      {/* BARRA SUPERIOR: MES + BOTÓN EDICIÓN MASIVA */}
      <div className="p-4 border-b border-slate-100 bg-slate-50 dark:bg-slate-800 flex items-center justify-between gap-3">
        <h2 className="text-lg font-black dark:text-white capitalize">
          {monthLabel} {filtros.anio}
        </h2>
        {(role === "admin" || role === "supervisor") && (
          <div className="flex items-center gap-2">
            {modoMasivo && (
              <button
                onClick={handleToggleMasivo}
                disabled={savingMasivo}
                className="flex items-center gap-2 rounded-lg border border-slate-300 bg-white dark:bg-slate-700 dark:border-slate-600 px-3 py-1.5 text-xs font-bold text-slate-600 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-600 transition-colors disabled:opacity-50"
              >
                Cancelar
              </button>
            )}
            <button
              onClick={modoMasivo ? handleSaveMasivo : handleToggleMasivo}
              disabled={savingMasivo}
              className={`flex items-center gap-2 rounded-lg px-4 py-1.5 text-xs font-black uppercase tracking-wide transition-all disabled:opacity-60 ${
                modoMasivo
                  ? "bg-emerald-600 hover:bg-emerald-700 text-white shadow-md"
                  : "bg-[#004a99] hover:bg-[#0061bd] text-white"
              }`}
            >
              {savingMasivo && (
                <Loader2 size={13} className="animate-spin" />
              )}
              {modoMasivo ? "✓ Guardar horas masivas" : "⋮ Editar horas masivo"}
            </button>
          </div>
        )}
      </div>

      {/* APLICAR HORARIO A DÍAS ELEGIDOS (SOLO EN MODO MASIVO) */}
      {modoMasivo && (
        <div className="p-3 bg-blue-50/80 dark:bg-blue-950/40 border-b border-blue-100 dark:border-blue-900/50 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-black text-[#004a99] dark:text-blue-300 uppercase tracking-wide">
            <CalendarClock size={16} />
            <span>Aplicar horario a días</span>
          </div>
          <button
            onClick={() => setIsSeleccionDiasOpen(true)}
            className="bg-[#004a99] hover:bg-[#0061bd] text-white text-xs font-bold px-3.5 py-1.5 rounded-lg shadow-sm transition-all flex items-center gap-1.5 uppercase tracking-wide"
          >
            <CalendarDays size={14} /> Elegir días y horario
          </button>
          {mensajeAplicado && (
            <p className="w-full text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
              ✓ {mensajeAplicado}
            </p>
          )}
        </div>
      )}

      {/* CABECERA DE DÍAS */}
      <div className="grid grid-cols-7 divide-x divide-slate-100 dark:divide-slate-700 bg-slate-100 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-700">
        {DIAS_SEMANA.map((dia) => (
          <div
            key={dia}
            className="py-2 text-center text-[10px] md:text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-wide"
          >
            {dia}
          </div>
        ))}
      </div>

      {/* GRID DEL CALENDARIO */}
      <div className="grid grid-cols-7 auto-rows-fr divide-x divide-y divide-slate-100 dark:divide-slate-700 bg-white dark:bg-slate-900 flex-1">
        {Array.from({ length: 42 }).map((_, index) => {
          const dayNumber = index - firstWeekday + 1;
          const esDiaValido = dayNumber > 0 && dayNumber <= daysInMonth;
          const info = data.find((d) => d.dia === dayNumber);

          // Determinar si es clickeable
          const esClickeable =
            esDiaValido &&
            !info?.esFuturo &&
            (!!info?.registroId ||
              info?.estado === "falta" ||
              info?.estado === "tardanza" ||
              info?.estado === "pendiente" ||
              info?.estado === "justificado" ||
              !!info?.feriado);

          // Obtener estilo visual (fondo+borde+texto) siempre coherente.
          // El fondo/borde se aplican como estilo inline (rgba) para que
          // el color se vea siempre, sin depender de las clases bg-*-200
          // de Tailwind (que en este proyecto no se estaban aplicando).
          let cellStyle: React.CSSProperties = {};
          let textColorClass = "";
          if (!esDiaValido) {
            cellStyle = {};
            textColorClass = "text-slate-300 dark:text-slate-700";
          } else {
            const estilo = getEstiloDia(
              info?.estado || "libre",
              info?.esFuturo,
              info,
              data,
            );
            cellStyle = {
              backgroundColor: hexToRgba(estilo.hex, estilo.bgOpacity),
              boxShadow: `inset 0 0 0 1px ${hexToRgba(estilo.hex, estilo.borderOpacity)}`,
            };
            textColorClass = estilo.text;
          }

          // Texto del estado (grande y centrado)
          const estadoTexto =
            info && !info.esFuturo
              ? info.sinHorario && info.estado === "libre"
                ? "SIN HORARIO"
                : getEstadoLabel(info.estado)
              : info?.esFuturo
                ? "—"
                : "";

          return (
            <div
              key={index}
              onClick={() => !modoMasivo && esClickeable && handleOpenDetails(dayNumber)}
              style={cellStyle}
              className={`group relative flex flex-col items-center justify-center p-2 min-h-24 transition-all ${!modoMasivo && esClickeable ? "cursor-pointer hover:brightness-95" : ""} ${!esDiaValido ? "bg-slate-50/50 dark:bg-slate-950/50" : ""}`}
            >
              {/* NÚMERO DEL DÍA */}
              <span
                className={`text-xl md:text-2xl font-black mb-1 ${esDiaValido ? "text-black dark:text-white" : "text-slate-300 dark:text-slate-700"}`}
              >
                {esDiaValido ? dayNumber : ""}
              </span>

              {/* TEXTO DEL ESTADO */}
              {esDiaValido && info && !info.esFuturo && (
                <span
                  className={`text-[10px] font-bold uppercase tracking-wider opacity-90 ${textColorClass}`}
                >
                  {estadoTexto}
                </span>
              )}

              {/* NOMBRE Y DETALLE DEL FERIADO / JORNADA PARCIAL */}
              {esDiaValido && info?.feriado && (
                <span className="mt-0.5 max-w-[90%] truncate rounded bg-sky-100/80 px-1 py-0.5 text-[9px] font-black text-sky-800 dark:bg-sky-950/60 dark:text-sky-300" title={info.feriado.nombre}>
                  {info.feriado.nombre} {info.feriado.tipo === "jornada_parcial" ? "(½ Día)" : ""}
                </span>
              )}

              {/* INDICADOR EXTRA PARA NO LABORABLE */}
              {info?.estado === "no_laborable" && !info.registroId && !info?.feriado && (
                <span className="text-[9px] font-bold mt-1 opacity-75">
                  DESCANSO
                </span>
              )}

              {/* MINI-INPUTS MODO MASIVO: aparecen dentro de la celda en modo edición masiva */}
              {modoMasivo && esDiaValido && info && !info.esFuturo && (
                <div
                  className="mt-1.5 w-full px-1 space-y-1"
                  onClick={(e) => e.stopPropagation()}
                >
                  {/* Entrada (rojo) */}
                  <div className="flex items-center gap-1">
                    <span className="text-[10px] font-black text-red-500 uppercase w-5 shrink-0">
                      E
                    </span>
                    <input
                      type="time"
                      value={horasMasivas[dayNumber]?.entrada ?? ""}
                      onChange={(e) =>
                        setHorasMasivas((prev) => ({
                          ...prev,
                          [dayNumber]: {
                            ...(prev[dayNumber] ?? { entrada: "", salida: "" }),
                            entrada: e.target.value,
                          },
                        }))
                      }
                      className="w-full rounded border border-red-400 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300 text-[12px] font-bold px-1 py-0.5 focus:outline-none focus:ring-1 focus:ring-red-500"
                      style={{ colorScheme: "light" }}
                    />
                  </div>
                  {/* Salida (azul) */}
                  <div className="flex items-center gap-1">
                    <span className="text-[10px] font-black text-blue-500 uppercase w-5 shrink-0">
                      S
                    </span>
                    <input
                      type="time"
                      value={horasMasivas[dayNumber]?.salida ?? ""}
                      disabled={role !== "admin"}
                      title={role !== "admin" ? "Solo el administrador puede cambiar la salida" : undefined}
                      onChange={(e) =>
                        setHorasMasivas((prev) => ({
                          ...prev,
                          [dayNumber]: {
                            ...(prev[dayNumber] ?? { entrada: "", salida: "" }),
                            salida: e.target.value,
                          },
                        }))
                      }
                      className="w-full rounded border border-blue-400 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 text-[12px] font-bold px-1 py-0.5 focus:outline-none focus:ring-1 focus:ring-blue-500"
                      style={{ colorScheme: "light" }}
                    />
                  </div>
                  {/* Badge: horario que tenía ese día (en cada celda) */}
                  <div className="flex justify-center pt-1">
                    {info.horarioProgramado ? (
                      <span
                        title={`Horario del día: ${info.horarioProgramado.entrada ?? "--:--"} – ${info.horarioProgramado.salida ?? "--:--"}${info.horarioNombre ? ` · ${info.horarioNombre}` : ""}`}
                        className="max-w-full rounded-lg border border-slate-400/60 bg-slate-500/25 px-2 py-1 text-center text-[10px] font-bold leading-tight text-slate-800 dark:border-slate-400/50 dark:bg-slate-400/20 dark:text-slate-100"
                      >
                        <span className="block tabular-nums">
                          {info.horarioProgramado.entrada ?? "--:--"} –{" "}
                          {info.horarioProgramado.salida ?? "--:--"}
                        </span>
                        {info.horarioNombre && (
                          <span className="block text-[9px] font-semibold opacity-80">
                            {info.horarioNombre}
                          </span>
                        )}
                      </span>
                    ) : info.sinHorario ? (
                      <span className="rounded-lg border border-slate-400/40 bg-slate-500/15 px-2 py-1 text-[10px] font-bold text-slate-500 dark:text-slate-300">
                        Sin horario
                      </span>
                    ) : (
                      <span
                        title={
                          info.horarioNombre
                            ? `Horario: ${info.horarioNombre} (día de descanso)`
                            : undefined
                        }
                        className="rounded-lg border border-slate-400/40 bg-slate-500/15 px-2 py-1 text-[10px] font-bold text-slate-500 dark:text-slate-300"
                      >
                        Descanso
                      </span>
                    )}
                  </div>
                </div>
              )}

              {/* BOTONES DE ACCIÓN (Editar/Borrar): solo visibles fuera del modo masivo */}
              {!modoMasivo && info?.registroId && (
                <div
                  style={{ position: "absolute", top: "6px", right: "6px" }}
                  className="flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity z-10"
                >
                  {role === "admin" && (
                    <button
                      onClick={(e) => handleOpenDelete(e, dayNumber)}
                      className="text-slate-600 hover:text-red-600 dark:text-slate-300 dark:hover:text-red-400 p-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-full shadow-md"
                      title="Eliminar Registro"
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                  <button
                    onClick={(e) => handleOpenEdit(e, dayNumber)}
                    className="text-slate-600 hover:text-[#0061bd] dark:text-slate-300 dark:hover:text-[#5C9DFF] p-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-full shadow-md"
                    title="Editar Registro"
                  >
                    <Pencil size={16} />
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* MODALES (Edición, Detalle, Justificación, Eliminación) SE MANTIENEN IGUAL QUE ANTES */}
      {/* ... (Aquí irían los mismos modales del código anterior sin cambios visuales internos) ... */}

      {/* MODAL DE EDICION */}
      <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
        <DialogContent className="sm:max-w-125 rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900">
          <DialogHeader className="border-b border-slate-100 pb-4 dark:border-slate-700">
            <DialogTitle className="text-xl flex items-center gap-2">
              <Pencil size={20} className="text-[#0061bd]" /> Ajuste de
              Asistencia
            </DialogTitle>
            <DialogDescription>
              Modificando registro del día {selectedDay} de {monthLabel}
            </DialogDescription>
          </DialogHeader>
          <div className="py-4 space-y-4 max-h-[60vh] overflow-y-auto pr-2">
            <div className="space-y-1.5">
              <Label className="text-xs font-bold text-slate-500 flex items-center gap-2">
                <Clock size={14} /> Hora de Entrada
              </Label>
              <Input
                type="time"
                value={editEntrada}
                onChange={(e) => setEditEntrada(e.target.value)}
                className="h-10 font-bold"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs font-bold text-slate-500 flex items-center gap-2">
                  <Coffee size={14} /> Inicio Break
                </Label>
                <Input
                  type="time"
                  value={editInicioBreak}
                  onChange={(e) => setEditInicioBreak(e.target.value)}
                  disabled={role !== "admin"}
                  className="h-10 font-bold disabled:opacity-50"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-bold text-slate-500 flex items-center gap-2">
                  <Coffee size={14} /> Fin Break
                </Label>
                <Input
                  type="time"
                  value={editFinBreak}
                  onChange={(e) => setEditFinBreak(e.target.value)}
                  disabled={role !== "admin"}
                  className="h-10 font-bold disabled:opacity-50"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs font-bold text-slate-500 flex items-center gap-2">
                  <Utensils size={14} /> Inicio Almuerzo
                </Label>
                <Input
                  type="time"
                  value={editInicioAlmuerzo}
                  onChange={(e) => setEditInicioAlmuerzo(e.target.value)}
                  disabled={role !== "admin"}
                  className="h-10 font-bold disabled:opacity-50"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-bold text-slate-500 flex items-center gap-2">
                  <Utensils size={14} /> Fin Almuerzo
                </Label>
                <Input
                  type="time"
                  value={editFinAlmuerzo}
                  onChange={(e) => setEditFinAlmuerzo(e.target.value)}
                  disabled={role !== "admin"}
                  className="h-10 font-bold disabled:opacity-50"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-bold text-slate-500 flex items-center gap-2">
                <LogOut size={14} /> Hora de Salida
              </Label>
              <Input
                type="time"
                value={editSalida}
                onChange={(e) => setEditSalida(e.target.value)}
                disabled={role !== "admin"}
                className="h-10 font-bold disabled:opacity-50"
              />
            </div>
            {role === "supervisor" && (
              <p className="text-[10px] text-amber-600 bg-amber-50 dark:bg-amber-900/20 p-2 rounded-md border border-amber-200 dark:border-amber-800 mt-2">
                Nota: Como supervisor, solo tienes permiso para corregir la hora
                de entrada. Los demás campos son de lectura.
              </p>
            )}
          </div>
          <DialogFooter className="gap-2 pt-2 border-t border-slate-100 dark:border-slate-700">
            <Button
              variant="outline"
              onClick={() => setIsEditModalOpen(false)}
              disabled={saving}
            >
              Cancelar
            </Button>
            <Button
              onClick={handleSave}
              disabled={saving || !hayCambios}
              className="bg-[#004a99] hover:bg-[#0061bd] text-white font-bold"
            >
              {saving && <Loader2 size={14} className="mr-2 animate-spin" />}{" "}
              Guardar Cambios
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* MODAL DE CONFIRMACIÓN DE BORRADO */}
      <Dialog open={isDeleteConfirmOpen} onOpenChange={setIsDeleteConfirmOpen}>
        <DialogContent className="sm:max-w-95 rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900">
          <DialogHeader className="border-b border-slate-100 pb-4 dark:border-slate-700">
            <DialogTitle className="text-xl flex items-center gap-2">
              <Trash2 size={20} className="text-red-500" /> Confirmar
              Eliminación
            </DialogTitle>
            <DialogDescription>
              ¿Estás seguro de eliminar el registro del día {selectedDay} de{" "}
              {monthLabel}?
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Esta acción no se puede deshacer. Se eliminarán todas las marcas
              de tiempo de ese día.
            </p>
          </div>
          <DialogFooter className="gap-2 pt-2 border-t border-slate-100 dark:border-slate-700">
            <Button
              variant="outline"
              onClick={() => setIsDeleteConfirmOpen(false)}
              disabled={deleting}
            >
              Cancelar
            </Button>
            <Button
              onClick={handleDelete}
              disabled={deleting}
              className="bg-red-600 hover:bg-red-700 text-white font-bold"
            >
              {deleting && <Loader2 size={14} className="mr-2 animate-spin" />}{" "}
              Sí, Eliminar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* MODAL: ELEGIR DÍAS Y APLICAR HORARIO */}
      <SeleccionarDiasModal
        abierto={isSeleccionDiasOpen}
        onCerrar={() => setIsSeleccionDiasOpen(false)}
        anio={Number(filtros.anio)}
        mes={Number(filtros.mes)}
        dias={data}
        puedeEditarSalida={role === "admin"}
        onAplicar={handleAplicarDias}
      />

      {/* MODAL DE DETALLES DEL DIA */}
      <Dialog open={isDetailModalOpen} onOpenChange={setIsDetailModalOpen}>
        <DialogContent className="sm:max-w-95 rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900 max-h-[90vh] overflow-y-auto">
          <DialogHeader className="border-b border-slate-100 pb-4 sticky top-0 bg-white dark:bg-slate-900 dark:border-slate-700 z-10">
            <DialogTitle className="text-xl flex items-center gap-2">
              {(() => {
                if (infoSelected?.estado === "puntual")
                  return <CheckCircle2 className="text-green-500" size={24} />;
                if (infoSelected?.estado === "tardanza")
                  return <Clock className="text-amber-500" size={24} />;
                if (infoSelected?.estado === "falta")
                  return <XCircle className="text-red-500" size={24} />;
                if (infoSelected?.estado === "justificado")
                  return <FileText className="text-purple-500" size={24} />;
                if (infoSelected?.estado === "pendiente")
                  return <Clock className="text-blue-500" size={24} />;
                if (infoSelected?.estado === "feriado")
                  return <CalendarX2 className="text-red-500" size={24} />;
                if (infoSelected?.estado === "no_laborable")
                  return <CalendarClock className="text-amber-500" size={24} />;
                return <Clock className="text-slate-400" size={24} />;
              })()}
              Registro Día {selectedDay} de{" "}
              {monthLabel.charAt(0).toUpperCase() + monthLabel.slice(1)}
            </DialogTitle>
          </DialogHeader>
          <div className="py-4 space-y-4">
            {!infoSelected ? (
              <div className="text-center text-slate-500 py-4">Sin datos</div>
            ) : (
              <>
                {infoSelected.feriado && (
                  <div className="flex items-center justify-between p-3 rounded-lg border border-red-200 bg-red-50 dark:bg-red-900/20 dark:border-red-800">
                    <span className="font-bold text-sm uppercase tracking-wide text-red-700 dark:text-red-400 flex items-center gap-2">
                      <Snowflake size={16} />{" "}
                      {infoSelected.feriado.es_medio_dia ? "½ " : ""}
                      {infoSelected.feriado.nombre}
                    </span>
                    <Badge className="bg-red-100 text-red-700 border-red-200 hover:bg-red-200 dark:bg-red-900/40 dark:text-red-300 dark:border-red-700 text-[9px] px-2 py-0.5 h-5">
                      {infoSelected.feriado.tipo === "feriado"
                        ? "FERIADO"
                        : infoSelected.feriado.tipo === "no_laborable"
                          ? "NO LABORABLE"
                          : "JORNADA PARCIAL"}
                    </Badge>
                  </div>
                )}
                <div
                  className={`flex items-center justify-between p-3 rounded-lg border ${getEstiloDia(infoSelected.estado, infoSelected.esFuturo, infoSelected, data).bg} ${getEstiloDia(infoSelected.estado, infoSelected.esFuturo, infoSelected, data).text}`}
                >
                  <span className="font-bold text-sm uppercase tracking-wide">
                    Estado
                  </span>
                  <span className="font-black">
                    {getEstadoLabel(infoSelected.estado)}
                  </span>
                </div>
                {infoSelected.estado === "tardanza" && (
                  <div className="flex items-center justify-between p-3 bg-amber-50 dark:bg-amber-900/20 rounded-lg border border-amber-200 dark:border-amber-800">
                    <span className="text-amber-700 dark:text-amber-400 text-sm font-bold flex items-center gap-2">
                      <Clock size={16} /> Minutos Tardanza
                    </span>
                    <span className="font-black text-amber-700 dark:text-amber-400">
                      {infoSelected.minutosTardanza} min
                    </span>
                  </div>
                )}
                {(infoSelected.exceso_bano ?? 0) > 0 && (
                  <div className="flex items-center justify-between p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                    <span className="text-blue-700 dark:text-blue-400 text-sm font-bold flex items-center gap-2">
                      <Coffee size={16} /> Exceso de Baño
                    </span>
                    <span className="font-black text-blue-700 dark:text-blue-400">
                      {infoSelected.exceso_bano} min
                    </span>
                  </div>
                )}
                {infoSelected.registroId && (
                  <div className="space-y-2.5">
                    <FilaTiempo
                      icono={<Clock size={16} />}
                      label="Entrada"
                      valor={infoSelected.entrada}
                    />
                    <FilaTiempo
                      icono={<Coffee size={16} />}
                      label="Inicio Break"
                      valor={infoSelected.inicioBreak}
                    />
                    <FilaTiempo
                      icono={<Coffee size={16} />}
                      label="Fin Break"
                      valor={infoSelected.finBreak}
                    />
                    <FilaTiempo
                      icono={<Utensils size={16} />}
                      label="Inicio Almuerzo"
                      valor={infoSelected.inicioAlmuerzo}
                    />
                    <FilaTiempo
                      icono={<Utensils size={16} />}
                      label="Fin Almuerzo"
                      valor={infoSelected.finAlmuerzo}
                    />
                    <FilaTiempo
                      icono={<LogOut size={16} />}
                      label="Salida"
                      valor={infoSelected.salida}
                    />
                  </div>
                )}
                {infoSelected.horarioProgramado && (
                  <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700">
                    <span className="text-slate-500 dark:text-slate-400 text-sm font-semibold flex items-center gap-2">
                      <CalendarClock size={16} /> Horario del día
                    </span>
                    <span className="text-right">
                      <span className="block font-black text-slate-700 dark:text-slate-200 tabular-nums">
                        {infoSelected.horarioProgramado.entrada ?? "--:--"} –{" "}
                        {infoSelected.horarioProgramado.salida ?? "--:--"}
                      </span>
                      {infoSelected.horarioProgramado.horario && (
                        <span className="block text-[10px] font-medium text-slate-400">
                          {infoSelected.horarioProgramado.horario}
                        </span>
                      )}
                    </span>
                  </div>
                )}
                {infoSelected.justificacionDetalle && (
                  <div
                    onClick={(e) =>
                      handleOpenJustificacionDetalle(
                        e,
                        infoSelected.justificacionDetalle!,
                      )
                    }
                    className="mt-4 p-4 rounded-xl border border-purple-100 bg-purple-50/50 dark:bg-purple-900/10 dark:border-purple-800 space-y-3 cursor-pointer hover:bg-purple-100/60 dark:hover:bg-purple-900/20 transition-colors"
                    title="Ver detalle completo"
                  >
                    <div className="flex items-center justify-between border-b border-purple-100 dark:border-purple-800/50 pb-2">
                      <span className="text-xs font-black uppercase tracking-widest text-purple-700 dark:text-purple-300 flex items-center gap-1.5">
                        <FileCheck2 size={14} /> Detalle de Justificación
                      </span>
                      <Badge className="bg-purple-100 text-purple-700 border-purple-200 hover:bg-purple-200 dark:bg-purple-900/40 dark:text-purple-300 dark:border-purple-700 text-[9px] px-2 py-0.5 h-5">
                        {infoSelected.justificacionDetalle.tipo}
                      </Badge>
                    </div>
                    <div className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-2 text-sm">
                      <span className="text-purple-600/70 dark:text-purple-400/70 font-bold flex items-center gap-1.5">
                        <CalendarDays size={14} /> Periodo:
                      </span>
                      <span className="font-bold text-slate-800 dark:text-slate-200">
                        {infoSelected.justificacionDetalle.fecha_inicio.slice(
                          0,
                          10,
                        )}
                        {infoSelected.justificacionDetalle.fecha_inicio !==
                          infoSelected.justificacionDetalle.fecha_fin
                          ? ` al ${infoSelected.justificacionDetalle.fecha_fin.slice(0, 10)}`
                          : ""}
                      </span>
                      <span className="text-purple-600/70 dark:text-purple-400/70 font-bold flex items-start gap-1.5 mt-0.5">
                        <MessageSquareText size={14} className="shrink-0" />{" "}
                        Motivo:
                      </span>
                      <span className="font-medium text-slate-700 dark:text-slate-300 italic leading-snug">
                        &ldquo;{infoSelected.justificacionDetalle.motivo}&rdquo;
                      </span>
                    </div>
                    {infoSelected.justificacionDetalle.comentario_admin && (
                      <div className="mt-2 p-3 rounded-lg bg-blue-50 border border-blue-100 dark:bg-blue-900/20 dark:border-blue-800">
                        <p className="text-[10px] font-black uppercase tracking-wider text-blue-600 dark:text-blue-400 mb-1 flex items-center gap-1">
                          <UserRound size={12} /> Respuesta del Admin
                        </p>
                        <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                          {infoSelected.justificacionDetalle.comentario_admin}
                        </p>
                      </div>
                    )}
                  </div>
                )}
                {puedeJustificar && (
                  <Button
                    onClick={handleOpenJustificar}
                    className="w-full mt-2 bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs uppercase gap-2"
                  >
                    <FileCheck2 size={16} /> Justificar este día
                  </Button>
                )}
                {infoSelected.registroId &&
                  !puedeJustificar &&
                  !infoSelected.justificacionDetalle &&
                  !infoSelected.feriado && (
                    <p className="text-xs text-slate-500 text-center mt-3 italic">
                      Haz clic en el ícono de lápiz para editar los tiempos.
                    </p>
                  )}
              </>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* MODAL DE FORMULARIO JUSTIFICAR */}
      <Dialog
        open={isJustificarModalOpen}
        onOpenChange={setIsJustificarModalOpen}
      >
        <DialogContent className="sm:max-w-130 rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900">
          <DialogHeader className="border-b border-slate-100 pb-4 dark:border-slate-700">
            <DialogTitle className="text-xl flex items-center gap-2">
              <FileCheck2 size={20} className="text-purple-600" /> Justificar
              ausencia
            </DialogTitle>
            <DialogDescription>
              Día {selectedDay} de {monthLabel} · La solicitud quedará pendiente
              de aprobación del administrador.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4 max-h-[60vh] overflow-y-auto pr-2">
            <JustificacionForm
              value={
                justificacionData
                  ? {
                    tipo_justificacion: justificacionData.tipo_justificacion,
                    fecha_inicio: justificacionData.fecha_inicio,
                    fecha_fin: justificacionData.fecha_fin,
                    motivo: justificacionData.motivo,
                    archivo: justificacionData.archivo,
                  }
                  : undefined
              }
              onChange={setJustificacionData}
            />
          </div>
          <DialogFooter className="gap-2 pt-2 border-t border-slate-100 dark:border-slate-700">
            <Button
              variant="outline"
              onClick={() => setIsJustificarModalOpen(false)}
              disabled={savingJustificacion}
            >
              Cancelar
            </Button>
            <Button
              onClick={handleEnviarJustificacion}
              disabled={savingJustificacion}
              className="bg-purple-600 hover:bg-purple-700 text-white font-bold"
            >
              {savingJustificacion && (
                <Loader2 size={14} className="mr-2 animate-spin" />
              )}{" "}
              Enviar a aprobación
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* MODAL DE DETALLE DE JUSTIFICACIÓN */}
      <Dialog
        open={isJustificacionDetalleOpen}
        onOpenChange={setIsJustificacionDetalleOpen}
      >
        <DialogContent className="!w-[550px] !max-w-[550px] rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900 p-0 overflow-hidden">
          <DialogHeader className="p-6 pb-4 border-b border-slate-100 bg-slate-50 dark:bg-slate-800 dark:border-slate-700">
            <DialogTitle className="text-xl flex items-center gap-2 text-purple-700 dark:text-purple-300">
              <FileCheck2 size={24} /> Detalle de Justificación
            </DialogTitle>
          </DialogHeader>
          {selectedJustificacionDetalle && (
            <div className="p-6 space-y-5">
              <div className="flex items-center justify-between p-3 rounded-lg bg-purple-50 dark:bg-purple-900/20 border border-purple-100 dark:border-purple-800">
                <span className="text-xs font-bold text-purple-700 dark:text-purple-300 uppercase flex items-center gap-2">
                  <CalendarDays size={16} /> Periodo Justificado
                </span>
                <span className="font-black text-sm text-purple-900 dark:text-purple-100">
                  {selectedJustificacionDetalle.fecha_inicio.slice(0, 10)}
                  {selectedJustificacionDetalle.fecha_inicio !==
                    selectedJustificacionDetalle.fecha_fin
                    ? ` al ${selectedJustificacionDetalle.fecha_fin.slice(0, 10)}`
                    : ""}
                </span>
              </div>
              <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">
                  Tipo de Solicitud
                </p>
                <p className="text-sm font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                  <Briefcase size={14} className="text-blue-500" />{" "}
                  {selectedJustificacionDetalle.tipo}
                </p>
              </div>
              <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">
                  Motivo / Detalle
                </p>
                <p className="text-sm font-medium text-slate-700 dark:text-slate-300 italic border-l-4 border-purple-200 dark:border-purple-700 pl-3 py-1 bg-slate-50 dark:bg-slate-800/50 rounded-r-md">
                  &ldquo;{selectedJustificacionDetalle.motivo}&rdquo;
                </p>
              </div>
              {selectedJustificacionDetalle.comentario_admin && (
                <div className="mt-4 p-4 rounded-xl border border-blue-100 bg-blue-50/50 dark:bg-blue-900/20 dark:border-blue-800">
                  <p className="text-[10px] font-black uppercase tracking-widest text-blue-600 dark:text-blue-400 mb-2 flex items-center gap-1.5">
                    <UserRound size={12} /> Comentario del Administrador
                  </p>
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 leading-relaxed">
                    {selectedJustificacionDetalle.comentario_admin}
                  </p>
                </div>
              )}
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex justify-end">
                <Badge
                  className={`rounded-md border px-3 py-1 text-[10px] font-black uppercase tracking-widest ${selectedJustificacionDetalle.estado === "aprobado" ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-300" : "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300"}`}
                >
                  {selectedJustificacionDetalle.estado === "aprobado"
                    ? "Aprobado"
                    : "Pendiente de Aprobación"}
                </Badge>
              </div>
            </div>
          )}
          <DialogFooter className="p-4 pt-0 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-700">
            <Button
              variant="outline"
              onClick={() => setIsJustificacionDetalleOpen(false)}
              className="w-full sm:w-auto font-bold"
            >
              Cerrar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
