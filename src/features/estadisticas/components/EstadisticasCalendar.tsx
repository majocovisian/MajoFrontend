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
  const [actionType, setActionType] = useState<"editar" | "justificar" | null>(
    null,
  );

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
    setActionType(null);
    setIsEditModalOpen(true);
  };

  const handleOpenDetails = (day: number) => {
    setSelectedDay(day);
    setIsDetailModalOpen(true);
  };

  const handleSave = () => {
    setCalendarData((prev) =>
      prev.map((item) =>
        item.dia === selectedDay
          ? { ...item, valor: "ASISTIÓ", tipo: "asistencia" }
          : item,
      ),
    );
    setIsEditModalOpen(false);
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
              className={`p-3 md:p-4 relative flex flex-col group ${esDiaValido ? "cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800" : ""}`}
            >
              <span className="text-xs font-bold text-slate-600 dark:text-slate-400">
                {esDiaValido ? dayNumber : ""}
              </span>
              {esDiaValido && (
                <div className="flex-1 flex flex-col justify-center">
                  {info ? (
                    <div
                      className={`text-[9px] font-black rounded-md text-center py-1 w-full border ${info.tipo === "asistencia" ? "bg-green-100 text-green-700 border-green-200" : "bg-red-100 text-red-600 border-red-200"}`}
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
                  className="mt-2 h-12 text-lg border-slate-200 focus:border-blue-500"
                />
              </div>
            )}

            {actionType === "justificar" && <JustificacionForm />}
          </div>

          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setIsEditModalOpen(false)}>
              Cancelar
            </Button>
            <Button
              onClick={handleSave}
              disabled={!actionType}
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              Guardar Cambios
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
