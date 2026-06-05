import * as React from "react";
import { useState, useEffect } from "react";
import { Pencil, Clock, Coffee, LogOut, CheckCircle2 } from "lucide-react";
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
import { AsistenciaSelector } from "@/features/estadisticas/components/AsistenciaSelector";
import { JustificacionForm } from "@/features/estadisticas/components/JustificacionForm";
import { MESES } from "../constants/estadisticas.constants";
import { EstadisticaFiltros, CalendarData } from "@/types/estadisticas.types";

interface Props {
  filtros: EstadisticaFiltros;
  data: CalendarData[];
}

export function EstadisticasCalendar({ filtros, data }: Props) {
  const [calendarData, setCalendarData] = useState<CalendarData[]>(data);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const [newTime, setNewTime] = useState("");
  const [justificacionText, setJustificacionText] = useState("");
  const [actionType, setActionType] = useState<"editar" | "justificar" | null>(
    null,
  );
  const [justificacionData, setJustificacionData] = useState({
    departamento: '',
    fecha: '',
    motivo: '',
    solicita: '',
    detalle: '',
    archivos: [] as File[],
  });

  useEffect(() => {
    setCalendarData(data);
  }, [data]);

  const monthLabel =
    MESES.find((item) => item.value === filtros.mes)?.label ?? "Mes";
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

  const handleOpenEdit = (e: React.MouseEvent, day: number) => {
    e.stopPropagation();
    setSelectedDay(day);
    setNewTime("");
    setJustificacionText("");
    setJustificacionData({
      departamento: '',
      fecha: '',
      motivo: '',
      solicita: '',
      detalle: '',
      archivos: [],
    });
    setActionType(null);
    setIsEditModalOpen(true);
  };

  const handleOpenDetails = (day: number) => {
    setSelectedDay(day);
    setIsDetailModalOpen(true);
  };

  const handleSave = () => {
    if (!selectedDay || !actionType) return;

    setCalendarData((prev) =>
      prev.map((item) => {
        if (item.dia !== selectedDay) return item;

        if (actionType === "editar" && newTime) {
          return {
            ...item,
            valor: "ASISTIO",
            tipo: "asistencia",
            horaEntrada: newTime,
          };
        }

        if (actionType === "justificar" && justificacionData.motivo && justificacionData.detalle) {
          return {
            ...item,
            valor: "JUSTIFICADO",
            tipo: "justificado",
            justificacion: `${justificacionData.motivo} - ${justificacionData.detalle}`,
          };
        }

        return item;
      }),
    );

    setIsEditModalOpen(false);
    setActionType(null);
    setNewTime("");
    setJustificacionData({
      departamento: '',
      fecha: '',
      motivo: '',
      solicita: '',
      detalle: '',
      archivos: [],
    });
  };

  const getDayData = (day: number | null) => {
    if (!day) return null;
    return calendarData.find((d) => d.dia === day);
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-xl shadow-xl border border-slate-200 dark:border-slate-700 overflow-hidden flex flex-col flex-1 min-h-[420px]">
      <div className="p-4 border-b border-slate-100 bg-slate-50 dark:bg-slate-800">
        <h2 className="text-lg font-black dark:text-white">
          {monthLabel} {filtros.anio}
        </h2>
      </div>

      <div className="grid grid-cols-7 grid-rows-5 divide-x divide-y divide-slate-100 dark:divide-slate-700 bg-white dark:bg-slate-900 flex-1">
        {Array.from({ length: 35 }).map((_, index) => {
          const dayNumber = index - firstWeekday + 1;
          const esDiaValido = dayNumber > 0 && dayNumber <= daysInMonth;
          const info = calendarData.find((d) => d.dia === dayNumber);

          return (
            <div
              key={index}
              onClick={() => esDiaValido && handleOpenDetails(dayNumber)}
              className={`p-3 md:p-4 relative flex flex-col group ${
                esDiaValido
                  ? "cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800"
                  : ""
              }`}
            >
              <span className="text-xs font-bold text-slate-600 dark:text-slate-400">
                {esDiaValido ? dayNumber : ""}
              </span>
              {esDiaValido && (
                <div className="flex-1 flex flex-col justify-center">
                  {info ? (
                    <div
                      className={`text-[9px] font-black rounded-md text-center py-1 w-full border ${
                        info.tipo === "asistencia"
                          ? "bg-green-100 text-green-700 border-green-200"
                          : "bg-red-100 text-red-600 border-red-200"
                      }`}
                    >
                      {info.valor}
                    </div>
                  ) : (
                    <span className="text-[10px] text-slate-400 dark:text-slate-500">
                      Libre
                    </span>
                  )}
                  <button
                    onClick={(e) => handleOpenEdit(e, dayNumber)}
                    className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 text-slate-400 hover:text-amber-500"
                  >
                    <Pencil size={14} />
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* MODAL DE EDICIÓN */}
      <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
        <DialogContent className="sm:max-w-[600px] rounded-2xl">
          <DialogHeader className="border-b pb-4">
            <DialogTitle className="text-xl">Ajuste de Asistencia</DialogTitle>
            <DialogDescription>
              Modificando registro del día {selectedDay}
            </DialogDescription>
          </DialogHeader>

          <div className="py-6 space-y-6">
            <AsistenciaSelector value={actionType} onChange={setActionType} />

            {actionType === "editar" && (
              <div className="animate-in fade-in duration-300">
                <Label className="text-slate-500">Nueva hora de entrada</Label>
                <Input
                  type="time"
                  value={newTime}
                  onChange={(e) => setNewTime(e.target.value)}
                  className="mt-2 h-12 text-lg border-slate-200 focus:border-blue-500"
                />
              </div>
            )}

            {actionType === "justificar" && (
              <div className="animate-in fade-in duration-300">
                <Label className="text-slate-500">Motivo de justificación</Label>
                <JustificacionForm 
                  value={justificacionData}
                  onChange={setJustificacionData}
                />
                
              </div>
            )}
          </div>

          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setIsEditModalOpen(false)}>
              Cancelar
            </Button>
            <Button
              onClick={handleSave}
              disabled={
                !actionType || 
                (actionType === "editar" && !newTime) || 
                (actionType === "justificar" && (!justificacionData.motivo || !justificacionData.detalle))
              }
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              Guardar Cambios
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* MODAL DE DETALLES MEJORADO Y FUNCIONAL */}
      <Dialog open={isDetailModalOpen} onOpenChange={setIsDetailModalOpen}>
        <DialogContent className="sm:max-w-[420px] rounded-2xl">
          <DialogHeader className="border-b pb-4">
            <DialogTitle className="text-xl flex items-center gap-2">
              {(() => {
                const dayData = getDayData(selectedDay);
                if (dayData?.tipo === "asistencia") {
                  return <CheckCircle2 className="text-green-500" />;
                }
                if (dayData?.tipo === "justificado") {
                  return <Clock className="text-amber-500" />;
                }
                return <Clock className="text-slate-400" />;
              })()}
              Registro Día {selectedDay}
            </DialogTitle>
          </DialogHeader>

          <div className="py-6 space-y-4">
            {(() => {
              const dayData = getDayData(selectedDay);

              if (!dayData) {
                return (
                  <div className="text-center py-8 text-slate-500">
                    📅 Día libre sin registro
                  </div>
                );
              }

              if (dayData.tipo === "justificado") {
                return (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-3 bg-amber-50 rounded-lg">
                      <span className="text-amber-700 flex items-center gap-2">
                        <Clock size={16} /> Estado
                      </span>
                      <span className="font-bold text-amber-700">
                        Justificado
                      </span>
                    </div>
                    <div className="p-3 bg-slate-50 rounded-lg">
                      <span className="text-slate-500 block mb-2">
                        Motivo:
                      </span>
                      <p className="text-slate-700">
                        {dayData.justificacion || "Sin motivo especificado"}
                      </p>
                    </div>
                  </div>
                );
              }

              // Asistencia normal
              return (
                <>
                  <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                    <span className="text-slate-500 flex items-center gap-2">
                      <Clock size={16} /> Entrada
                    </span>
                    <span className="font-bold">
                      {dayData.horaEntrada || "08:00 AM"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                    <span className="text-slate-500 flex items-center gap-2">
                      <Coffee size={16} /> Break
                    </span>
                    <span className="font-bold">
                      {dayData.horaBreak || "01:00 PM"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                    <span className="text-slate-500 flex items-center gap-2">
                      <LogOut size={16} /> Salida
                    </span>
                    <span className="font-bold">
                      {dayData.horaSalida || "05:00 PM"}
                    </span>
                  </div>
                </>
              );
            })()}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}