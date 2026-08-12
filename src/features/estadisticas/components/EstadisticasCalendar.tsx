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
import { api } from "@/lib/axios";
import { useLayoutSession } from "@/features/layout/hooks/useLayoutSession";
import { JustificacionForm } from "./JustificacionForm";
import type { JustificacionFormData } from "./JustificacionForm";
import { justificacionesService } from "@/features/justificaciones/services/justificacionesService";
import { io, Socket } from "socket.io-client";

// Estructura de cada dia devuelta por el backend (incluye tiempos del registro)
interface DiaCalendario {
  dia: number;
  estado:
    | "libre"
    | "puntual"
    | "tardanza"
    | "falta"
    | "justificado"
    | "pendiente"; // Añadido "pendiente" por si el backend lo soporta
  registroId: string | null;
  minutosTardanza: number;
  entrada: string | null;
  inicioBreak: string | null;
  finBreak: string | null;
  inicioAlmuerzo: string | null;
  finAlmuerzo: string | null;
  salida: string | null;
}

interface Props {
  filtros: { mes: string; anio: string; empleadoId: string };
  data: DiaCalendario[];
  onRegistroActualizado: () => void;
}

// Dias de la semana empezando en domingo (getDay()=0 es domingo), acorde al layout del calendario
const DIAS_SEMANA = [
  "DOMINGO",
  "LUNES",
  "MARTES",
  "MIERCOLES",
  "JUEVES",
  "VIERNES",
  "SABADO",
];

// Formatea a hora legible ej. 08:00 AM leyendo el ISO como hora local sin conversion de zona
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

// Extrae HH:MM para input type="time" directamente del ISO sin conversion de zona
const toInputTime = (dateString: string | null) => {
  if (!dateString) return "";
  const match = dateString.match(/T(\d{2}):(\d{2})/);
  if (!match) return "";
  return `${match[1]}:${match[2]}`;
};

// Convierte un dia del mes a clave YYYY-MM-DD usando los filtros (una sola linea, tecnico)
const aFechaKey = (anio: string, mes: string, dia: number): string =>
  `${anio}-${mes.padStart(2, "0")}-${String(dia).padStart(2, "0")}`;

// Fila reutilizable para mostrar un tiempo en el modal de detalles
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
  onRegistroActualizado,
}: Props) {
  const { role } = useLayoutSession();
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isJustificarModalOpen, setIsJustificarModalOpen] = useState(false);
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [savingJustificacion, setSavingJustificacion] = useState(false);

  const [editEntrada, setEditEntrada] = useState("");
  const [editInicioBreak, setEditInicioBreak] = useState("");
  const [editFinBreak, setEditFinBreak] = useState("");
  const [editInicioAlmuerzo, setEditInicioAlmuerzo] = useState("");
  const [editFinAlmuerzo, setEditFinAlmuerzo] = useState("");
  const [editSalida, setEditSalida] = useState("");

  // Datos del formulario de justificacion (controlado)
  const [justificacionData, setJustificacionData] =
    useState<JustificacionFormData | null>(null);

  // --- SOLUCIÓN 1: WebSockets para actualización en tiempo real ---
  useEffect(() => {
    const socketUrl = `${process.env.NEXT_PUBLIC_SOCKET_URL || "http://localhost:3000"}/justificaciones`;
    const socket: Socket = io(socketUrl, {
      transports: ["websocket"],
      withCredentials: true,
    });

    const handleActualizacion = () => {
      // Si el admin aprueba/rechaza desde el otro panel, recargamos el calendario automáticamente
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
      case "pendiente": // Estilo para cuando está en revisión
        return "bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-400 dark:border-blue-800";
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
      default:
        return "Libre";
    }
  };

  const infoSelected = data.find((d) => d.dia === selectedDay) ?? null;

  // --- SOLUCIÓN 2: Lógica mejorada para el botón Justificar ---
  // Un dia se puede justificar si es falta o tardanza y aun no esta justificado ni pendiente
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
    // Permitimos abrir detalle tambien en dias justificables (falta/tardanza/pendiente) aunque no tengan registroId
    if (!info) return;
    if (!info.registroId && info.estado === "libre") return;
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

  // Abre el modal de justificacion pre-rellenando el rango con el dia seleccionado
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

  // Envía la justificacion al backend (multipart) y recarga el calendario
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
      // Recarga el resumen: el socket también disparará onRegistroActualizado automáticamente
      onRegistroActualizado();
    } catch (error: any) {
      alert(
        error.response?.data?.message || "Error al enviar la justificación",
      );
    } finally {
      setSavingJustificacion(false);
    }
  };

  // Guardar solo los campos que realmente cambiaron, como hora local sin zona (evita desfase UTC y 403 al supervisor)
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
      await api.put(
        `/api/estadisticas/registro/${infoSelected.registroId}`,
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
    <div className="bg-white dark:bg-slate-900 rounded-xl shadow-xl border border-slate-200 dark:border-slate-700 overflow-hidden flex flex-col flex-1 min-h-105">
      <div className="p-4 border-b border-slate-100 bg-slate-50 dark:bg-slate-800 capitalize">
        <h2 className="text-lg font-black dark:text-white">
          {monthLabel} {filtros.anio}
        </h2>
      </div>

      {/* Cabecera de dias de la semana: DOMINGO ... SABADO */}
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
          // Clickeable si tiene registro o si es justificable (falta, tardanza, pendiente)
          const esClickeable =
            esDiaValido &&
            (!!info?.registroId ||
              info?.estado === "falta" ||
              info?.estado === "tardanza" ||
              info?.estado === "pendiente");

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
                  {info ? (
                    <div
                      className={`text-[8px] md:text-[9px] font-black rounded-md text-center py-1 w-full border uppercase tracking-tight ${getEstadoStyles(
                        info.estado,
                      )}`}
                    >
                      {getEstadoLabel(info.estado)}
                    </div>
                  ) : (
                    <span className="text-[10px] text-slate-300 dark:text-slate-600 italic pl-1">
                      Libre
                    </span>
                  )}

                  {info?.registroId && (
                    <button
                      onClick={(e) => handleOpenEdit(e, dayNumber)}
                      className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 text-slate-400 hover:text-[#0061bd] transition-opacity p-1 bg-white/80 dark:bg-slate-900/80 rounded-full shadow-sm"
                      title="Editar Registro"
                    >
                      <Pencil size={12} />
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* MODAL DE EDICION (logica de roles: supervisor solo entrada, admin todo) */}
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

      {/* MODAL DE DETALLES (vista rapida con todos los tiempos del dia + boton justificar) */}
      <Dialog open={isDetailModalOpen} onOpenChange={setIsDetailModalOpen}>
        <DialogContent className="sm:max-w-95 rounded-2xl">
          <DialogHeader className="border-b pb-4">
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
                return <Clock className="text-slate-400" size={24} />;
              })()}
              Registro Día {selectedDay}
            </DialogTitle>
            <DialogDescription className="sr-only">
              Detalle del registro de asistencia del día {selectedDay}
            </DialogDescription>
          </DialogHeader>

          <div className="py-4 space-y-2.5">
            {!infoSelected ? (
              <div className="text-center text-slate-500 py-4">Sin datos</div>
            ) : (
              <>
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

                {/* Tiempos del dia (solo si hay registro) */}
                {infoSelected.registroId && (
                  <>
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
                  </>
                )}

                {/* Boton JUSTIFICAR: solo si es falta o tardanza */}
                {puedeJustificar && (
                  <Button
                    onClick={handleOpenJustificar}
                    className="w-full mt-2 bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs uppercase gap-2"
                  >
                    <FileCheck2 size={16} />
                    Justificar este día
                  </Button>
                )}

                {/* Mensaje si ya está justificado */}
                {infoSelected.estado === "justificado" && (
                  <p className="text-xs text-purple-600 dark:text-purple-400 text-center mt-3 font-semibold">
                    Este día ya cuenta con una justificación aprobada.
                  </p>
                )}

                {/* Mensaje si está pendiente de aprobación */}
                {infoSelected.estado === "pendiente" && (
                  <div className="mt-3 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg text-center">
                    <p className="text-xs text-blue-700 dark:text-blue-300 font-bold flex items-center justify-center gap-2">
                      <Clock size={14} /> Solicitud pendiente de aprobación
                    </p>
                    <p className="text-[10px] text-blue-600/80 dark:text-blue-400/80 mt-1">
                      El administrador revisará tu solicitud pronto.
                    </p>
                  </div>
                )}

                {infoSelected.registroId &&
                  !puedeJustificar &&
                  infoSelected.estado !== "justificado" &&
                  infoSelected.estado !== "pendiente" && (
                    <p className="text-xs text-slate-500 text-center mt-3 italic">
                      Haz clic en el ícono de lápiz para editar los tiempos.
                    </p>
                  )}
              </>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* MODAL DE JUSTIFICACION (formulario adaptado, rango pre-rellenado con el dia) */}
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
    </div>
  );
}
