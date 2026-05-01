"use client"
import * as React from "react"
import { 
  AppWindow, ChevronLeft, Plus, Search, Filter, 
  ClipboardList, Clock, RotateCcw, CheckCircle, Info, Bell, ShieldCheck
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { useRouter } from "next/navigation"

export default function ListadoTareasPage() {
  const router = useRouter()

  return (
    <div className="max-w-[1100px] mx-auto p-4 space-y-5 animate-in fade-in duration-500">
      
      {/* HEADER DE LA VISTA COMPACTO */}
      <div className="flex justify-between items-end border-b pb-3 border-white/10">
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" onClick={() => router.back()} className="h-8 w-8 text-white/60 hover:text-white">
            <ChevronLeft size={20} />
          </Button>
          <div className="p-1.5 bg-white/10 backdrop-blur-md rounded-lg text-white border border-white/10">
            <AppWindow size={18} />
          </div>
          <div>
            <h1 className="text-xl font-black text-[#40a9ff] uppercase tracking-tighter leading-none">ASIGNAR TAREAS</h1>
            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mt-0.5 italic">Tareas de: <span className="text-white not-italic">Angela Moss</span></p>
          </div>
        </div>
        <div className="text-right">
          <h3 className="text-xl font-black text-[#40a9ff] leading-none">8:45 AM</h3>
          <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest mt-0.5">20 de febrero del 2026</p>
        </div>
      </div>

      {/* KPIS CON ICONO A LA IZQUIERDA Y CENTRADOS */}
      <div className="grid grid-cols-4 gap-3">
        <KPICardMini title="Total Tareas" value="24" icon={ClipboardList} color="blue" />
        <KPICardMini title="Pendientes" value="5" icon={Clock} color="slate" />
        <KPICardMini title="En proceso" value="7" icon={RotateCcw} color="amber" />
        <KPICardMini title="Completadas" value="12" icon={CheckCircle} color="emerald" />
      </div>

      {/* TABLA DE TAREAS */}
      <div className="bg-white rounded-xl shadow-xl overflow-hidden border border-slate-100 max-w-[1000px] mx-auto">
        <div className="px-5 py-3 border-b border-slate-50 flex justify-between items-center bg-white">
          <h2 className="text-[12px] font-black text-slate-700 uppercase tracking-tight">Listado de Tareas Recientes</h2>
          <div className="flex gap-1">
            <Button variant="ghost" size="icon" className="h-7 w-7 text-slate-300"><Filter size={14}/></Button>
            <Button variant="ghost" size="icon" className="h-7 w-7 text-slate-300"><Search size={14}/></Button>
          </div>
        </div>

        <Table>
          <TableHeader className="bg-slate-50/50">
            <TableRow className="text-[9px] uppercase font-black text-slate-400 tracking-widest border-none">
              <TableHead className="pl-6 h-8">Título</TableHead>
              <TableHead className="h-8">Descripción</TableHead>
              <TableHead className="text-center h-8">Prioridad</TableHead>
              <TableHead className="text-center h-8">Inicio</TableHead>
              <TableHead className="text-center h-8">Límite</TableHead>
              <TableHead className="text-right pr-6 h-8">Estado</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TaskRowSmall titulo="Optimización SEO" desc="Mejorar el ranking orgánico..." prioridad="ALTA" inicio="01/10/23" fin="15/10/23" estado="En proceso" />
            <TaskRowSmall titulo="Reporte Mensual" desc="Generar reporte de KPIs..." prioridad="MEDIA" inicio="02/10/23" fin="05/10/23" estado="Pendiente" />
            <TaskRowSmall titulo="Actualización DB" desc="Migración de datos a nueva..." prioridad="ALTA" inicio="25/09/23" fin="30/09/23" estado="Completada" />
          </TableBody>
        </Table>

        {/* PAGINACIÓN */}
        <div className="px-5 py-3 border-t border-slate-50 flex justify-between items-center bg-white">
          <span className="text-[9px] font-bold text-slate-300 uppercase italic">Mostrando 1-4 de 24 tareas</span>
          <div className="flex items-center gap-3">
            <Button 
              onClick={() => router.push('/tareas/asignarTarea')}
              className="h-7 bg-[#0061BD] hover:bg-[#0050A0] text-white font-black px-4 rounded-lg text-[9px] uppercase gap-2 shadow-lg shadow-blue-100"
            >
              <Plus size={14} /> Asignar nueva tarea
            </Button>
            <div className="flex gap-1 scale-90 origin-right">
              <Button variant="outline" className="h-7 px-2 text-[9px] font-bold border-slate-100 text-slate-400">Anterior</Button>
              <Button className="h-7 w-7 bg-[#0061BD] text-white text-[9px] font-bold">1</Button>
              <Button variant="ghost" className="h-7 w-7 text-slate-300 text-[9px] font-bold">2</Button>
              <Button variant="outline" className="h-7 px-2 text-[9px] font-bold border-slate-100 text-slate-400">Siguiente</Button>
            </div>
          </div>
        </div>
      </div>

      {/* INFO CARDS ACTUALIZADAS AL FINAL */}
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

// COMPONENTE KPI CORREGIDO: ICONO IZQUIERDA Y CENTRADO
function KPICardMini({ title, value, icon: Icon, color }: any) {
  const iconColors: any = {
    blue: "text-blue-600 bg-blue-50",
    slate: "text-slate-500 bg-slate-50",
    amber: "text-amber-500 bg-amber-50",
    emerald: "text-emerald-500 bg-emerald-50"
  }
  return (
    <Card className="p-4 border-none shadow-md rounded-xl bg-white flex flex-col items-center justify-center text-center">
      <p className="text-[9px] font-black text-slate-400 uppercase tracking-tighter mb-2">{title}</p>
      <div className="flex items-center gap-3">
        <div className={`p-1.5 rounded-lg ${iconColors[color]}`}>
          <Icon size={16} />
        </div>
        <h3 className="text-2xl font-black text-slate-800 leading-none">{value}</h3>
      </div>
    </Card>
  )
}

// INFO CARD REUTILIZABLE
function InfoCard({ icon, text }: { icon: React.ReactNode, text: string }) {
  return (
    <div className="bg-white/10 backdrop-blur-md border border-white/20 p-4 rounded-xl flex items-start gap-3 shadow-lg">
      <div className="shrink-0 mt-0.5">{icon}</div>
      <p className="text-[11px] font-medium text-white leading-relaxed opacity-90">{text}</p>
    </div>
  )
}

// FILA DE TABLA
function TaskRowSmall({ titulo, desc, prioridad, inicio, fin, estado }: any) {
  const prioStyle: any = { ALTA: "bg-red-100 text-red-600", MEDIA: "bg-amber-100 text-amber-600", BAJA: "bg-blue-100 text-blue-600" }
  const statusStyle: any = { "En proceso": "text-blue-500 bg-blue-50", "Pendiente": "text-slate-300 bg-slate-50", "Completada": "text-emerald-500 bg-emerald-50" }

  return (
    <TableRow className="border-slate-50 hover:bg-slate-50/50">
      <TableCell className="pl-6 py-2.5 font-black text-slate-700 text-[11px] uppercase tracking-tight">{titulo}</TableCell>
      <TableCell className="text-slate-400 text-[10px] font-medium">{desc}</TableCell>
      <TableCell className="text-center">
        <Badge className={`${prioStyle[prioridad]} border-none shadow-none text-[8px] font-black px-1.5 h-4`}>{prioridad}</Badge>
      </TableCell>
      <TableCell className="text-center text-slate-400 text-[10px] font-bold">{inicio}</TableCell>
      <TableCell className="text-center text-slate-400 text-[10px] font-bold">{fin}</TableCell>
      <TableCell className="text-right pr-6">
        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[8px] font-black uppercase ${statusStyle[estado]}`}>
          <span className="h-1 w-1 rounded-full bg-current" /> {estado}
        </span>
      </TableCell>
    </TableRow>
  )
}