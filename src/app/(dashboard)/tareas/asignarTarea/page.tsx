"use client"
import * as React from "react"
import { 
  AppWindow, CheckCircle2, Calendar, Info, Bell, ShieldCheck, ChevronLeft 
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { useRouter } from "next/navigation"

export default function AsignarTareaPage() {
  const router = useRouter()

  return (
    <div className="max-w-[1100px] mx-auto p-4 space-y-6 animate-in fade-in duration-500">
      
      {/* HEADER: Se queda con el tamaño original */}
      <div className="flex justify-between items-end border-b pb-4 border-white/10">
        <div className="flex items-center gap-3">
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => router.back()}
            className="text-white/60 hover:text-white hover:bg-white/10"
          >
            <ChevronLeft size={24} />
          </Button>
          <div className="p-2 bg-white/10 backdrop-blur-md rounded-lg text-white border border-white/10 shadow-md">
            <AppWindow size={22} />
          </div>
          <div>
            <h1 className="text-2xl font-black text-[#40a9ff] uppercase tracking-tighter leading-none">
              ASIGNAR TAREAS
            </h1>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-1">
              Asiga labores a los Asesores
            </p>
          </div>
        </div>
        <div className="text-right">
          <h3 className="text-2xl font-black text-[#40a9ff] leading-none">8:45 AM</h3>
          <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mt-0.5">20 de febrero del 2026</p>
        </div>
      </div>

      {/* FORMULARIO: Versión compacta para evitar scroll */}
      <div className="bg-white rounded-xl shadow-xl overflow-hidden border border-slate-100">
        <div className="bg-[#f8fafc] px-5 py-2 border-b border-slate-100 flex items-center gap-2">
          <CheckCircle2 size={15} className="text-[#0061BD]" />
          <span className="text-[12px] font-bold text-slate-700">Detalles de la Asignación</span>
        </div>

        <div className="p-5 space-y-4"> {/* Padding reducido de p-8 a p-5 */}
          <div className="grid grid-cols-2 gap-x-6 gap-y-3">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">Empleado asignado</label>
              <Select>
                <SelectTrigger className="h-8 text-xs border-slate-200">
                  <SelectValue placeholder="Seleccionar empleado" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="angela">Angela Moss</SelectItem>
                  <SelectItem value="daniel">Daniel Enrique</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">Título de la tarea</label>
              <Input placeholder="Ej: Revisión de honorarios Q3" className="h-8 text-xs border-slate-200" />
            </div>

            <div className="col-span-2 space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">Descripción</label>
              <Textarea 
                placeholder="Detalle los objetivos..." 
                className="min-h-[70px] text-xs border-slate-200 resize-none py-2"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase flex items-center gap-1.5">
                <Calendar size={12} /> Fecha de inicio
              </label>
              <Input type="date" className="h-8 text-xs border-slate-200" />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase flex items-center gap-1.5">
                <Calendar size={12} /> Fecha límite
              </label>
              <Input type="date" className="h-8 text-xs border-slate-200" />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase">Prioridad</label>
              <Select defaultValue="media">
                <SelectTrigger className="h-8 text-xs border-slate-200">
                  <SelectValue placeholder="Media" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="alta">Alta</SelectItem>
                  <SelectItem value="media">Media</SelectItem>
                  <SelectItem value="baja">Baja</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase">Estado inicial</label>
              <Select defaultValue="pendiente">
                <SelectTrigger className="h-8 text-xs border-slate-200">
                  <SelectValue placeholder="Pendiente" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pendiente">Pendiente</SelectItem>
                  <SelectItem value="proceso">En Proceso</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex items-center space-x-2 pt-1 border-t border-slate-50">
            <Checkbox id="notify" className="h-3.5 w-3.5" />
            <label htmlFor="notify" className="text-[10px] font-medium text-slate-500 cursor-pointer">
              Notificar al empleado por correo y sistema
            </label>
          </div>
        </div>

        <div className="px-6 py-3 bg-slate-50/50 flex justify-end items-center gap-4 border-t border-slate-100">
          <button 
            onClick={() => router.back()}
            className="text-[11px] font-bold text-slate-400 hover:text-slate-600 transition-colors"
          >
            Cancelar
          </button>
          <Button className="h-8 bg-[#0061BD] hover:bg-[#0050A0] text-white font-black px-8 rounded-lg flex items-center gap-2 text-[10px] uppercase shadow-md">
            <CheckCircle2 size={15} /> Asignar tarea
          </Button>
        </div>
      </div>

      {/* INFO CARDS: Se quedan con el tamaño original */}
      <div className="grid grid-cols-3 gap-4">
        <InfoCard 
          icon={<Info className="text-amber-500" size={18} />}
          text="Las tareas marcadas como Alta prioridad aparecen primero en el dashboard del asesor."
        />
        <InfoCard 
          icon={<Bell className="text-blue-500" size={18} />}
          text="Se enviará una notificación push si el usuario tiene activada la app móvil."
        />
        <InfoCard 
          icon={<ShieldCheck className="text-emerald-500" size={18} />}
          text="Todas las asignaciones quedan registradas en el historial de gestión."
        />
      </div>
    </div>
  )
}

function InfoCard({ icon, text }: { icon: React.ReactNode, text: string }) {
  return (
    <div className="bg-white/10 backdrop-blur-md border border-white/20 p-4 rounded-xl flex items-start gap-3">
      <div className="shrink-0">{icon}</div>
      <p className="text-[10px] font-medium text-white leading-tight opacity-90">{text}</p>
    </div>
  )
}