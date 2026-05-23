import { Empleado } from "@/types/empleado.types";
import { CalendarDay } from "@/types/asistencia.types";

export const initialEmployeesData: Empleado[] = [
  { id: 1, name: "Keneth", type: "Administrador", role: "Backooffice", area: "Vodafone", status: "Activo", horario: "9:00 am - 19:00 pm", photo: "/images/Hu.webp" },
  { id: 2, name: "Luis", type: "Estructura", role: "Asesores", area: "Slamin", status: "Activo", horario: "8:00 am - 17:00 pm", photo: "" },
  { id: 3, name: "Leonardo", type: "Empleado", role: "Vendedores", area: "Común", status: "Inactivo", horario: "9:00 am - 18:00 pm", photo: "" },
  { id: 4, name: "Edson", type: "Estructura", role: "Soporte Tecnico", area: "Vodafone", status: "Activo", horario: "10:00 am - 19:00 pm", photo: "" },
  { id: 5, name: "Hector", type: "Administrador", role: "Fidelización", area: "Slamin", status: "Activo", horario: "7:00 am - 16:00 pm", photo: "" },
  { id: 6, name: "Rolando", type: "Empleado", role: "Cerrador", area: "Común", status: "Activo", horario: "11:00 am - 20:00 pm", photo: "" },
];

export const initialCalendarDays: CalendarDay[] = [
  ...[25, 26, 27, 28, 29, 30].map(d => ({ id: `prev-${d}`, day: d, status: 'none' as const, isCurrentMonth: false })),
  { id: 'cur-1', day: 1, status: 'presente', isCurrentMonth: true },
  { id: 'cur-2', day: 2, status: 'presente', isCurrentMonth: true },
  { id: 'cur-3', day: 3, status: 'presente', isCurrentMonth: true },
  { id: 'cur-4', day: 4, status: 'tarde', isCurrentMonth: true },
  { id: 'cur-5', day: 5, status: 'presente', isCurrentMonth: true },
  { id: 'cur-6', day: 6, status: 'presente', isCurrentMonth: true },
  { id: 'cur-7', day: 7, status: 'feriado', isCurrentMonth: true },
  { id: 'cur-8', day: 8, status: 'feriado', isCurrentMonth: true },
  { id: 'cur-9', day: 9, status: 'presente', isCurrentMonth: true },
  { id: 'cur-10', day: 10, status: 'ausente', isCurrentMonth: true },
  { id: 'cur-11', day: 11, status: 'presente', isCurrentMonth: true },
  { id: 'cur-12', day: 12, status: 'presente', isCurrentMonth: true },
  { id: 'cur-13', day: 13, status: 'vacaciones', isCurrentMonth: true },
  { id: 'cur-14', day: 14, status: 'feriado', isCurrentMonth: true },
  { id: 'cur-15', day: 15, status: 'feriado', isCurrentMonth: true },
  { id: 'cur-16', day: 16, status: 'vacaciones', isCurrentMonth: true },
  { id: 'cur-17', day: 17, status: 'vacaciones', isCurrentMonth: true },
  { id: 'cur-18', day: 18, status: 'presente', isCurrentMonth: true },
  { id: 'cur-19', day: 19, status: 'presente', isCurrentMonth: true },
  { id: 'cur-20', day: 20, status: 'presente', isCurrentMonth: true },
  { id: 'cur-21', day: 21, status: 'feriado', isCurrentMonth: true },
  { id: 'cur-22', day: 22, status: 'feriado', isCurrentMonth: true },
  { id: 'cur-23', day: 23, status: 'presente', isCurrentMonth: true },
  { id: 'cur-24', day: 24, status: 'vacaciones', isCurrentMonth: true, isActive: true },
  ...[25, 26, 27, 28, 29].map(d => ({ id: `cur-${d}`, day: d, status: 'feriado' as const, isCurrentMonth: true }))
];
