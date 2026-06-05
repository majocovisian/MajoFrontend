import { Dialog, DialogContent, DialogTitle, DialogClose } from "@/components/ui/dialog";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { X, UserCheck, UserX } from "lucide-react";
import type { Empleado } from "@/types/empleado.types";
import { CalendarDayStatus } from "@/types/asistencia.types";

interface CalendarDay {
  id: string;
  day: number;
  status: CalendarDayStatus;
  isCurrentMonth: boolean;
  isActive?: boolean;
}

interface EmpleadoLibretaModalProps {
  employee: Empleado | null;
  isOpen: boolean;
  onClose: (val: boolean) => void;
  calendarDays: CalendarDay[];
  updateDayStatus: (id: string, newStatus: CalendarDayStatus) => void;
}

// Componente Day interno tipado
function CalendarDayBlock({ day, status, isCurrentMonth, isActive }: { day: number; status: string; isCurrentMonth: boolean; isActive?: boolean; onStatusChange?: (s: CalendarDayStatus) => void }) {
  return (
    <div className={`p-2 border rounded-md text-xs font-bold text-center ${isCurrentMonth ? '' : 'opacity-50'} ${isActive ? 'bg-blue-50' : 'bg-white'}`}>
      <div>{day}</div>
      <div className={`mt-1 text-[8px] uppercase ${status === 'Presente' ? 'text-green-600' : 'text-slate-600'}`}>{status}</div>
    </div>
  );
}

export function EmpleadoLibretaModal({ employee, isOpen, onClose, calendarDays, updateDayStatus }: EmpleadoLibretaModalProps) {
  if (!employee) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[900px] p-0 bg-white rounded-3xl shadow-2xl border-none overflow-hidden font-inter">
        <DialogTitle className="sr-only">Historial de Asistencia</DialogTitle>
        <div className="flex flex-col h-full max-h-[90vh] overflow-y-auto">
          {/* Header */}
          <div className="p-6 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="relative">
                <Avatar className="h-12 w-12 rounded-xl shadow-sm border border-slate-100">
                  <AvatarImage src={employee.photo} alt={employee.name} className="object-cover" />
                  <AvatarFallback className="bg-amber-100 text-amber-800 font-bold rounded-xl">
                    {employee.name.substring(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="absolute -bottom-1 -right-1 w-3.5 h-3.5 bg-green-500 border-2 border-white rounded-full"></div>
              </div>
              <div>
                <h2 className="text-lg font-black text-slate-900 leading-tight tracking-tight">{employee.name}</h2>
                <p className="text-xs font-semibold text-slate-500">ID: MC-00{employee.id} • {employee.role}</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex items-center gap-3 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100">
                <button aria-label="Mes anterior" title="Mes anterior" className="text-slate-400 hover:text-slate-700 font-bold">&lt;</button>
                <span className="text-xs font-bold text-slate-700">Octubre 2023</span>
                <button aria-label="Mes siguiente" title="Mes siguiente" className="text-slate-400 hover:text-slate-700 font-bold">&gt;</button>
              </div>
              <DialogClose asChild>
                <button aria-label="Cerrar modal" title="Cerrar modal" className="text-slate-400 hover:text-slate-700 cursor-pointer">
                  <X className="w-5 h-5" />
                </button>
              </DialogClose>
            </div>
          </div>

          <div className="p-6 grid grid-cols-1 md:grid-cols-5 gap-8">
            <div className="md:col-span-3 space-y-4">
              <div className="grid grid-cols-7 text-center mb-2">
                {['LUN', 'MAR', 'MIÉ', 'JUE', 'VIE', 'SÁB', 'DOM'].map(d => (
                  <div key={d} className="text-[10px] font-black text-slate-400 uppercase tracking-wider">{d}</div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-2">
                {calendarDays.map((d: CalendarDay) => (
                  <CalendarDayBlock
                    key={d.id}
                    day={d.day}
                    status={d.status}
                    isCurrentMonth={d.isCurrentMonth}
                    isActive={d.isActive}
                    onStatusChange={(status: CalendarDayStatus) => updateDayStatus(d.id, status)}
                  />
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-center gap-4 mt-6 text-[10px] font-bold text-slate-500">
                <div className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-green-500"></span> Presente</div>
                <div className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-amber-500"></span> Tarde</div>
                <div className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-red-500"></span> Ausente</div>
                <div className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-blue-500"></span> Vacaciones</div>
                <div className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-slate-300"></span> Finde/Feriado</div>
              </div>
            </div>

            <div className="md:col-span-2 space-y-4">
              <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-wider flex items-center gap-2">
                MÉTRICAS DE DESEMPEÑO
              </h3>

              <div className="bg-white border border-slate-100 rounded-2xl p-4 flex items-center justify-between shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-green-50 text-green-600 flex items-center justify-center">
                    <UserCheck className="w-4 h-4" />
                  </div>
                  <span className="font-bold text-slate-700 text-sm">Asistencia</span>
                </div>
                <span className="font-black text-slate-900">92.4%</span>
              </div>

              <div className="bg-white border border-slate-100 rounded-2xl p-4 flex items-center justify-between shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center">
                    <UserX className="w-4 h-4" />
                  </div>
                  <span className="font-bold text-slate-700 text-sm">Tardanzas</span>
                </div>
                <span className="font-black text-slate-900">4.2%</span>
              </div>

              <div className="bg-white border border-slate-100 rounded-2xl p-4 flex items-center justify-between shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-red-50 text-red-600 flex items-center justify-center">
                    <UserX className="w-4 h-4" />
                  </div>
                  <span className="font-bold text-slate-700 text-sm">Ausencias</span>
                </div>
                <span className="font-black text-slate-900">3.4%</span>
              </div>

              <div className="bg-blue-50/50 border border-blue-100 rounded-2xl p-4 mt-6">
                <h4 className="text-[10px] font-black text-blue-600 uppercase tracking-wider flex items-center gap-1.5 mb-2">
                  NOTA DE ANÁLISIS
                </h4>
                <p className="text-xs text-blue-900/70 font-medium leading-relaxed">
                  {employee.name.split(' ')[0]} mantiene una puntualidad excepcional en las últimas 3 semanas. Excelente desempeño.
                </p>
              </div>
            </div>
          </div>

          <div className="px-6 pb-6">
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-wider flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                REGISTRO DE ACTIVIDAD RECIENTE
              </div>
              <span className="text-[#0061bd] cursor-pointer hover:underline">Ver todos</span>
            </h3>

            <div className="bg-white border border-slate-100 rounded-2xl overflow-hidden shadow-sm">
              <table className="w-full text-left border-collapse">
                <thead className="bg-slate-50 border-b border-slate-100">
                  <tr>
                    <th className="px-4 py-3 text-[10px] font-black text-slate-500 uppercase">FECHA</th>
                    <th className="px-4 py-3 text-[10px] font-black text-slate-500 uppercase">ESTADO</th>
                    <th className="px-4 py-3 text-[10px] font-black text-slate-500 uppercase">ENTRADA</th>
                    <th className="px-4 py-3 text-[10px] font-black text-slate-500 uppercase">SALIDA</th>
                    <th className="px-4 py-3 text-[10px] font-black text-slate-500 uppercase">HORAS</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3">
                      <p className="text-sm font-bold text-slate-900">Oct 24, 2023</p>
                      <p className="text-[10px] font-medium text-slate-400">Hoy</p>
                    </td>
                    <td className="px-4 py-3">
                      <Badge className="bg-green-100 text-green-700 hover:bg-green-100 font-black px-2 py-0.5 text-[9px] uppercase shadow-none border-none">
                        PRESENTE
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-sm font-semibold text-slate-700">08:52 AM</td>
                    <td className="px-4 py-3 text-sm font-semibold text-slate-400">-- : --</td>
                    <td className="px-4 py-3 text-sm font-bold text-[#0061bd]">Activo</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div className="border-t border-slate-100 p-6 bg-slate-50 flex justify-end items-center gap-4">
            <button onClick={() => onClose(false)} className="text-sm font-bold text-slate-600 hover:text-slate-900">
              Cerrar
            </button>
            <Button onClick={() => onClose(false)} className="bg-[#0061bd] hover:bg-[#0052a3] text-white font-bold h-10 px-6 rounded-lg shadow-md">
              Guardar cambios
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
