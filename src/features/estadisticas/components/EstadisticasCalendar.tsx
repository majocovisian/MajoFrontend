import * as React from "react";
import { Pencil } from "lucide-react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MESES } from "../constants/estadisticas.constants";
import { EstadisticaFiltros, CalendarData } from "@/types/estadisticas.types";

interface Props {
  filtros: EstadisticaFiltros;
  data: CalendarData[];
}

export function EstadisticasCalendar({ filtros, data }: Props) {
  const monthLabel = MESES.find((item) => item.value === filtros.mes)?.label ?? "Mes";
  
  const getDaysInMonth = (year: number, month: number) => new Date(year, month, 0).getDate();
  const daysInMonth = getDaysInMonth(Number(filtros.anio), Number(filtros.mes));
  const firstWeekday = new Date(Number(filtros.anio), Number(filtros.mes) - 1, 1).getDay();

  return (
    <div className="bg-white dark:bg-slate-900 rounded-xl shadow-xl border border-slate-200 dark:border-slate-700 overflow-hidden flex flex-col flex-1 min-h-[420px] transition-colors duration-300">
      {/* Calendar Header */}
      <div className="p-4 border-b border-slate-100 dark:border-slate-700 flex flex-col gap-4 sm:flex-row justify-between items-start sm:items-center bg-slate-50 dark:bg-slate-800">
        <div className="space-y-1 text-left">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-400 dark:text-slate-300">
            Calendario filtrado
          </p>
          <h2 className="text-lg font-black text-slate-900 dark:text-white">
            {monthLabel} {filtros.anio}
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-300">
            {filtros.empleado ? `Empleado: ${filtros.empleado}` : "Todos los empleados"} ·{" "}
            {filtros.tipoEmpleado ? `Tipo: ${filtros.tipoEmpleado}` : "Cualquier tipo"}
          </p>
        </div>
        <Tabs defaultValue="día" className="h-9">
          <TabsList className="bg-slate-100 dark:bg-slate-700 h-9 p-1 rounded-md">
            {["Día", "Semana", "Año"].map((tab) => (
              <TabsTrigger
                key={tab}
                value={tab.toLowerCase()}
                className="h-7 px-4 text-[10px] sm:text-xs font-black data-[state=active]:bg-white dark:data-[state=active]:bg-slate-600 data-[state=active]:text-[#004a99] dark:data-[state=active]:text-[#63b3ed]"
              >
                {tab}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </div>

      {/* Days Header */}
      <div className="grid grid-cols-7 bg-slate-100 dark:bg-slate-800 border-b border-slate-100 dark:border-slate-700 uppercase shrink-0">
        {["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"].map((d) => (
          <div
            key={d}
            className="text-center py-2 text-[9px] font-black text-slate-600 dark:text-slate-300 tracking-widest"
          >
            {d}
          </div>
        ))}
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7 grid-rows-5 divide-x divide-y divide-slate-100 dark:divide-slate-700 bg-white dark:bg-slate-900 flex-1">
        {Array.from({ length: 35 }).map((_, index) => {
          const dayNumber = index - firstWeekday + 1;
          const esDiaValido = dayNumber > 0 && dayNumber <= daysInMonth;
          const info = data.find((d) => d.dia === dayNumber);
          const isSelectedDay = filtros.dia && String(dayNumber) === filtros.dia;

          return (
            <div
              key={index}
              className={`p-3 md:p-4 transition-all relative flex flex-col justify-between group ${
                esDiaValido
                  ? "hover:bg-slate-50 dark:hover:bg-slate-800/50"
                  : "bg-transparent"
              } ${isSelectedDay ? "ring-2 ring-[#004a99] dark:ring-[#63b3ed]/70 rounded-2xl z-10" : ""}`}
            >
              <div className="flex justify-between items-start w-full leading-none">
                <span
                  className={`text-xs font-bold ${
                    info?.hoy
                      ? "text-sky-600 dark:text-sky-400"
                      : "text-slate-600 dark:text-slate-400"
                  }`}
                >
                  {esDiaValido ? dayNumber : ""}
                </span>
                {esDiaValido && (
                  <button title="Editar día" className="opacity-0 group-hover:opacity-100 transition-opacity text-slate-400 dark:text-slate-500 hover:text-amber-500 dark:hover:text-amber-400">
                    <Pencil size={14} />
                  </button>
                )}
              </div>

              <div className="w-full flex flex-col justify-center mt-2 flex-1">
                {info ? (
                  <div
                    className={`text-[9px] sm:text-[10px] font-black rounded-md text-center py-1 mx-auto w-[90%] max-w-[120px] uppercase tracking-wider shadow-sm border ${
                      info.tipo === "asistencia"
                        ? "bg-green-100 text-green-700 border-green-200 dark:bg-green-900/40 dark:text-green-300 dark:border-green-700"
                        : info.tipo === "tardanza"
                        ? "bg-amber-100 text-amber-600 border-amber-200 dark:bg-amber-900/40 dark:text-amber-300 dark:border-amber-700"
                        : "bg-red-100 text-red-600 border-red-200 dark:bg-red-900/40 dark:text-red-300 dark:border-red-700"
                    }`}
                  >
                    {info.valor}
                  </div>
                ) : esDiaValido ? (
                  <span className="text-[10px] text-slate-400 dark:text-slate-500">
                    Libre
                  </span>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
