import * as React from "react";
import { useState, useEffect } from "react";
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
import type { JustificacionFormData } from "./JustificacionForm";
import { justificacionesService } from "@/features/justificaciones/services/justificacionesService";
import { estadisticasService } from "@/features/estadisticas/services/estadisticasService";
import { io, Socket } from "socket.io-client";
import type { FeriadoInfo } from "@/types/estadisticas.types";

// Estructura de cada dia devuelta por el backend (incluye tiempos del registro)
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
    | "no_laborable";
  registroId: string | null;
  minutosTardanza: number;
  entrada: string | null;
  inicioBreak: string | null;
  finBreak: string | null;
  inicioAlmuerzo: string | null;
  finAlmuerzo: string | null;
  salida: string | null;
  justificacionDetalle?: JustificacionDetalle | null;
  feriado?: FeriadoInfo | null; // info del feriado
  exceso_bano?: number; // exceso de baño en minutos
  esLaborable?: boolean; // si es día laborable según horario
  esFuturo?: boolean; // ✅ CAMBIO: día aún no transcurrido (no es FALTA)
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
  // Estados para el modal de detalle de justificación (clic en la etiqueta)
  const [isJustificacionDetalleOpen, setIsJustificacionDetalleOpen] =
    useState(false);
  const [selectedJustificacionDetalle, setSelectedJustificacionDetalle] =
    useState<JustificacionDetalle | null>(null);
  // Estado para confirmar borrado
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

  // ✅ Socket de JUSTIFICACIONES (el de estadísticas lo maneja el hook
  //    useEstadisticas → antes había doble refresco por escucharlo aquí también)
  useEffect(() => {
    const socketUrl = `${process.env.NEXT_PUBLIC_SOCKET_URL || "http://localhost:3000"}/justificaciones`;
    const socket: Socket = io(socketUrl, {
      transports: ["websocket"],
      withCredentials: true,
    });
    const handleActualizacion = () => {
      onRegistroActualizado();
    };
    socket.on("justificacion:creada", handleActualizacion);
    socket.on("justificacion:actualizada", handleActualizacion);
    socket.on("justificacion:eliminada", handleActualizacion);
    return () => {
      socket.off("justificacion:creada", handleActualizacion);
      socket.off("justificacion:actualizada", handleActualizacion);
      socket.off("justificacion:eliminada", handleActualizacion);
      socket.disconnect();
    };
  }, [onRegistroActualizado]);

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

  const getEstadoStyles = (estado: string) => {
    switch (estado) {
      case "puntual":
        return "bg-green-100 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-400 dark:border-green-800";
      case "tardanza":
        return "bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-400 dark:border-amber-800";
      case "falta":
        return "bg-red-100 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-800";
      case "justificado":
        return "bg-purple-100 text-purple-700 border-purple-200 dark:bg-purple-900/30 dark:text-purple-400 dark:border-purple-800";
      case "pendiente":
        return "bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-400 dark:border-blue-800";
      case "feriado":
        return "bg-red-100 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-800";
      case "no_laborable":
        return "bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-400 dark:border-amber-800";
      default:
        return "bg-transparent text-slate-400 border-transparent";
    }
  };

  const getEstadoLabel = (estado: string) => {
    switch (estado) {
      case "puntual":
        return "PUNTUAL";
      case "tardanza":
        return "TARDANZA";
      case "falta":
        return "FALTA";
      case "justificado":
        return "JUSTIFICADO";
      case "pendiente":
        return "PENDIENTE";
      case "feriado":
        return "FERIADO";
      case "no_laborable":
        return "NO LABORABLE";
      default:
        return "Libre";
    }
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
    if (!info) return;
    if (info.esFuturo) return; // ✅ día futuro: sin detalle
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
      // el socket ya dispara el refresco, pero llamamos por si acaso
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
    if (!justificacionData.tipo_justificacion) {
      alert("Selecciona el tipo de justificación");
      return;
    }
    if (!justificacionData.motivo.trim()) {
      alert("Escribe el detalle de la justificación");
      return;
    }
    setSavingJustificacion(true);
    try {
      await justificacionesService.crearJustificacion({
        id_empleado: filtros.empleadoId,
        tipo_justificacion: justificacionData.tipo_justificacion,
        fecha_inicio: justificacionData.fecha_inicio,
        fecha_fin: justificacionData.fecha_fin,
        motivo: justificacionData.motivo,
        archivo: justificacionData.archivo,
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
      // el socket ya dispara el refresco
    } catch (error: any) {
      alert(error.response?.data?.message || "Error al guardar cambios");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-xl shadow-xl border border-slate-200 dark:border-slate-700 overflow-hidden flex flex-col flex-1 min-h-105">
      <div className="p-4 border-b border-slate-100 bg-slate-50 dark:bg-slate-800 capitalize">
        <h2 className="text-lg font-black dark:text-white">
          {monthLabel} {filtros.anio}
        </h2>
      </div>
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
      <div className="grid grid-cols-7 auto-rows-fr divide-x divide-y divide-slate-100 dark:divide-slate-700 bg-white dark:bg-slate-900 flex-1">
        {Array.from({ length: 42 }).map((_, index) => {
          const dayNumber = index - firstWeekday + 1;
          const esDiaValido = dayNumber > 0 && dayNumber <= daysInMonth;
          const info = data.find((d) => d.dia === dayNumber);
          // ✅ CAMBIO: los días futuros no son clickeables
          const esClickeable =
            esDiaValido &&
            !info?.esFuturo &&
            (!!info?.registroId ||
              info?.estado === "falta" ||
              info?.estado === "tardanza" ||
              info?.estado === "pendiente" ||
              info?.estado === "justificado" ||
              !!info?.feriado);
          return (
            <div
              key={index}
              onClick={() => esClickeable && handleOpenDetails(dayNumber)}
              className={`p-2 md:p-3 relative flex flex-col group min-h-20 ${
                esClickeable
                  ? "cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50"
                  : ""
              }`}
            >
              <span className="text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">
                {esDiaValido ? dayNumber : ""}
              </span>
              {esDiaValido && (
                <div className="flex-1 flex flex-col justify-center gap-1">
                  {/* Badge de feriado (si aplica) */}
                  {info?.feriado && (
                    <div
                      className="text-[8px] md:text-[9px] font-black rounded-md text-center py-1 w-full border uppercase tracking-tight bg-red-100 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-800"
                      title={`${info.feriado.nombre} (${info.feriado.tipo})`}
                    >
                      {info.feriado.es_medio_dia ? "½ " : ""}
                      {info.feriado.nombre.slice(0, 12)}
                    </div>
                  )}
                  {/* ✅ CAMBIO: días futuros en gris con "—" (antes heredaban FALTA/Libre) */}
                  {info && !info.esFuturo ? (
                    info.justificacionDetalle ? (
                      <button
                        onClick={(e) =>
                          handleOpenJustificacionDetalle(
                            e,
                            info.justificacionDetalle!,
                          )
                        }
                        className={`text-[8px] md:text-[9px] font-black rounded-md text-center py-1 w-full border uppercase tracking-tight hover:opacity-80 transition-opacity ${getEstadoStyles(info.estado)}`}
                        title="Ver detalle de justificación"
                      >
                        {getEstadoLabel(info.estado)}
                      </button>
                    ) : (
                      <div
                        className={`text-[8px] md:text-[9px] font-black rounded-md text-center py-1 w-full border uppercase tracking-tight ${getEstadoStyles(info.estado)}`}
                      >
                        {getEstadoLabel(info.estado)}
                      </div>
                    )
                  ) : info?.esFuturo ? (
                    <div
                      className="text-[8px] md:text-[9px] font-black rounded-md text-center py-1 w-full border uppercase tracking-tight bg-slate-50 text-slate-300 border-slate-100 dark:bg-slate-800/40 dark:text-slate-600 dark:border-slate-700"
                      title="Día aún no transcurrido"
                    >
                      —
                    </div>
                  ) : (
                    <span className="text-[10px] text-slate-300 dark:text-slate-600 italic pl-1">
                      Libre
                    </span>
                  )}
                  {/* Botones de acción (editar + borrar) */}
                  {info?.registroId && (
                    <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      {role === "admin" && (
                        <button
                          onClick={(e) => handleOpenDelete(e, dayNumber)}
                          className="text-red-400 hover:text-red-600 p-1 bg-white/80 dark:bg-slate-900/80 rounded-full shadow-sm"
                          title="Eliminar Registro"
                        >
                          <Trash2 size={12} />
                        </button>
                      )}
                      <button
                        onClick={(e) => handleOpenEdit(e, dayNumber)}
                        className="text-slate-400 hover:text-[#0061bd] p-1 bg-white/80 dark:bg-slate-900/80 rounded-full shadow-sm"
                        title="Editar Registro"
                      >
                        <Pencil size={12} />
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* MODAL DE EDICION */}
      <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
        <DialogContent className="sm:max-w-125 rounded-2xl">
          <DialogHeader className="border-b pb-4">
            <DialogTitle className="text-xl flex items-center gap-2">
              <Pencil size={20} className="text-[#0061bd]" />
              Ajuste de Asistencia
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
                  className="h-10 font-bold disabled:opacity-50 disabled:cursor-not-allowed"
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
                  className="h-10 font-bold disabled:opacity-50 disabled:cursor-not-allowed"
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
                  className="h-10 font-bold disabled:opacity-50 disabled:cursor-not-allowed"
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
                  className="h-10 font-bold disabled:opacity-50 disabled:cursor-not-allowed"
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
                className="h-10 font-bold disabled:opacity-50 disabled:cursor-not-allowed"
              />
            </div>
            {role === "supervisor" && (
              <p className="text-[10px] text-amber-600 bg-amber-50 dark:bg-amber-900/20 p-2 rounded-md border border-amber-200 dark:border-amber-800 mt-2">
                Nota: Como supervisor, solo tienes permiso para corregir la hora
                de entrada. Los demás campos son de lectura.
              </p>
            )}
          </div>
          <DialogFooter className="gap-2 pt-2 border-t">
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
              {saving && <Loader2 size={14} className="mr-2 animate-spin" />}
              Guardar Cambios
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* MODAL DE CONFIRMACIÓN DE BORRADO */}
      <Dialog open={isDeleteConfirmOpen} onOpenChange={setIsDeleteConfirmOpen}>
        <DialogContent className="sm:max-w-95 rounded-2xl">
          <DialogHeader className="border-b pb-4">
            <DialogTitle className="text-xl flex items-center gap-2">
              <Trash2 size={20} className="text-red-500" />
              Confirmar Eliminación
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
          <DialogFooter className="gap-2 pt-2 border-t">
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
              {deleting && <Loader2 size={14} className="mr-2 animate-spin" />}
              Sí, Eliminar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* MODAL DE DETALLES DEL DIA */}
      <Dialog open={isDetailModalOpen} onOpenChange={setIsDetailModalOpen}>
        <DialogContent className="sm:max-w-95 rounded-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader className="border-b pb-4 sticky top-0 bg-white dark:bg-slate-900 z-10">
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
            <DialogDescription className="sr-only">
              Detalle del registro de asistencia del día {selectedDay}
            </DialogDescription>
          </DialogHeader>
          <div className="py-4 space-y-4">
            {!infoSelected ? (
              <div className="text-center text-slate-500 py-4">Sin datos</div>
            ) : (
              <>
                {/* Badge de feriado (si aplica) */}
                {infoSelected.feriado && (
                  <div className="flex items-center justify-between p-3 rounded-lg border border-red-200 bg-red-50 dark:bg-red-900/20 dark:border-red-800">
                    <span className="font-bold text-sm uppercase tracking-wide text-red-700 dark:text-red-400 flex items-center gap-2">
                      <Snowflake size={16} />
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
                  className={`flex items-center justify-between p-3 rounded-lg border ${getEstadoStyles(
                    infoSelected.estado,
                  )}`}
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
                {/* exceso de baño (si aplica) */}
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
                {/* Tiempos del dia (solo si hay registro) */}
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
                {/* BLOQUE DE JUSTIFICACIÓN */}
                {infoSelected.justificacionDetalle && (
                  <div className="mt-4 p-4 rounded-xl border border-purple-100 bg-purple-50/50 dark:bg-purple-900/10 dark:border-purple-800 space-y-3">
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
                        &ldquo;{infoSelected.justificacionDetalle.motivo}
                        &rdquo;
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
                    <FileCheck2 size={16} />
                    Justificar este día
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
        <DialogContent className="sm:max-w-130 rounded-2xl">
          <DialogHeader className="border-b pb-4">
            <DialogTitle className="text-xl flex items-center gap-2">
              <FileCheck2 size={20} className="text-purple-600" />
              Justificar ausencia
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
          <DialogFooter className="gap-2 pt-2 border-t">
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
              )}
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
        <DialogContent className="!w-[550px] !max-w-[550px] rounded-2xl p-0 overflow-hidden">
          <DialogHeader className="p-6 pb-4 border-b border-slate-100 bg-slate-50 dark:bg-slate-800 dark:border-slate-700">
            <DialogTitle className="text-xl flex items-center gap-2 text-purple-700 dark:text-purple-300">
              <FileCheck2 size={24} />
              Detalle de Justificación
            </DialogTitle>
            <DialogDescription className="sr-only">
              Información de la justificación del día seleccionado.
            </DialogDescription>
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
                  <Briefcase size={14} className="text-blue-500" />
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
                  className={`rounded-md border px-3 py-1 text-[10px] font-black uppercase tracking-widest ${
                    selectedJustificacionDetalle.estado === "aprobado"
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-300"
                      : "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300"
                  }`}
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
