"use client"
import * as React from "react"
import { Calendar as CalendarIcon, CheckCircle2, Trash2, LayoutGrid } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"

const tareas = [
  { id: 1, empleado: "JOSÉ CARLOS MARIÁTEGUI", descripcion: "Terminar Registros", fecha: "2025-04-01 - 2025-12-31", estado: "Pendiente" },
  { id: 2, empleado: "JOSÉ CARLOS MARIÁTEGUI", descripcion: "Averiguar si Keneth dará una play", fecha: "2025-04-01 - 2025-12-31", estado: "Pendiente" },
  { id: 3, empleado: "JOSÉ CARLOS MARIÁTEGUI", descripcion: "Registra los nuevos usuarios", fecha: "2025-04-01 - 2025-12-31", estado: "Pendiente" },
]

export default function TareasPage() {
  const [currentTime, setCurrentTime] = React.useState(new Date())

  React.useEffect(() => {
    const clock = setInterval(() => setCurrentTime(new Date()), 1000)
    return () => clearInterval(clock)
  }, [])

  const formattedTime = currentTime.toLocaleTimeString("es-PE", { hour: "2-digit", minute: "2-digit", hour12: true })
  const formattedDate = currentTime.toLocaleDateString("es-PE", { weekday: "long", day: "numeric", month: "long", year: "numeric" })

  return (
    <div className="relative h-auto w-full font-inter p-4 md:p-8 space-y-8 bg-transparent animate-in fade-in duration-500">

      <div className="relative z-10 space-y-8">
        {/* ── HEADER ── */}
        <header className="flex flex-wrap justify-between items-start gap-4 pb-4 border-b border-slate-200">
          <div className="space-y-1">
            <h1 className="text-3xl font-black tracking-tighter uppercase text-[#004a99] leading-none">
              Gestión de Tareas
            </h1>
            <p className="text-sm text-slate-500 font-medium">
              Tareas asignadas y pendientes — <span className="font-black text-[#0061bd]">Keneth David</span>
            </p>
          </div>
          <div className="text-right">
            <p className="text-3xl font-black text-[#004a99] leading-none tabular-nums">{formattedTime}</p>
            <p className="text-[11px] font-bold text-black mt-1 capitalize">{formattedDate}</p>
          </div>
        </header>

        {/* GRID DE TARJETAS */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {tareas.map((tarea) => (
            <Card key={tarea.id} className="border-none shadow-lg bg-white/95 backdrop-blur-sm border-t-4 border-[#004a99] overflow-hidden">
              <CardHeader className="p-3 pb-0">
                <div className="flex justify-between items-start gap-2">
                  <CardTitle className="text-lg font-black text-slate-800 leading-tight flex-1">{tarea.empleado}</CardTitle>
                  <Badge className="bg-amber-100 text-amber-700 font-bold text-[10px] px-2 py-0.5 border-none shadow-sm">{tarea.estado.toUpperCase()}</Badge>
                </div>
                <p className="text-sm font-medium text-slate-600 mt-2">{tarea.descripcion}</p>
              </CardHeader>
              
              <CardContent className="p-3 pt-2 pb-2">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-400">
                  <CalendarIcon size={12} /> <span>{tarea.fecha}</span>
                </div>
              </CardContent>

              <CardFooter className="p-3 pt-2 flex gap-2 border-t border-slate-50">
                
                {/* --- MODAL 1: TERMINADO (VERDE) --- */}
<Dialog>
  <DialogTrigger asChild>
    <Button size="sm" className="flex-1 bg-green-600 hover:bg-green-700 text-white font-bold text-[11px] h-8 px-2 shadow-sm">
      TERMINADO
    </Button>
  </DialogTrigger>
  
  <DialogContent className="sm:max-w-[550px] p-0 overflow-hidden border-none shadow-2xl rounded-2xl">
    {/* Título superior */}
    <DialogHeader className="p-4 border-b bg-white">
      <DialogTitle className="text-xl font-bold text-slate-700">Tarea Asignada</DialogTitle>
    </DialogHeader>

    <div className="p-6 space-y-6 bg-white">
      {/* Banner del Empleado - Color Verde Suave (Success) */}
      <div className="bg-[#dcfce7] p-4 rounded-xl flex items-center gap-4 border border-green-100">
        <Avatar className="h-12 w-12 border-2 border-white shadow-sm">
          <AvatarImage src="https://github.com/shadcn.png" />
          <AvatarFallback>LN</AvatarFallback>
        </Avatar>
        <div>
          <h4 className="font-black text-slate-800 text-xl leading-none">Leonardo</h4>
          <p className="text-sm font-bold text-slate-500 mt-1 uppercase tracking-tight">
            ID: 45092 • Depto. Operaciones
          </p>
        </div>
      </div>

      {/* Info de la tarea y Fecha alineada a la derecha */}
      <div className="flex justify-between items-start">
        <div className="space-y-1">
          <label className="text-xs font-black text-slate-800 uppercase tracking-wider">Trabajo a Realizar</label>
        </div>
        <div className="text-right space-y-1">
          <label className="text-xs font-bold text-slate-400 uppercase tracking-tighter">FECHA SOLICITADA</label>
          <div className="flex items-center gap-1 text-sm font-bold text-[#004a99]">
             <CalendarIcon size={14} className="text-blue-500" /> 04/01/2025
          </div>
        </div>
      </div>

      {/* Descripción */}
      <div className="space-y-2 mt-[-10px]">
        <label className="text-[11px] font-black text-slate-300 uppercase tracking-widest text-left block">DESCRIPCIÓN</label>
        <p className="text-base text-slate-500 font-medium border-l-2 border-green-200 pl-3 py-1">
          {tarea.descripcion}
        </p>
      </div>

      {/* Comentario del supervisor */}
      <div className="space-y-2">
        <label className="text-xs font-black text-slate-300 uppercase tracking-wider">
          Comentario del supervisor <span className="lowercase font-normal text-slate-300">(Opcional)</span>
        </label>
        <textarea 
          placeholder="Escribe un comentario sobre el resultado..."
          className="w-full min-h-[120px] p-4 text-base bg-[#f8fafc] border border-slate-100 rounded-lg text-slate-600 focus:outline-none focus:ring-2 focus:ring-green-500/20 transition-all shadow-inner"
        />
      </div>
    </div>

    {/* Footer con los botones de éxito */}
    <div className="p-4 bg-white flex justify-end gap-3 border-t">
      <Button 
        variant="ghost" 
        className="bg-[#dfe7ef] hover:bg-[#cfd9e5] text-slate-600 font-bold text-sm px-8 h-11 rounded-lg"
      >
        Cancelar
      </Button>
      <Button 
        className="bg-[#00a859] hover:bg-[#008f4c] text-white font-bold text-sm px-6 h-11 gap-2 rounded-lg shadow-md shadow-green-100"
      >
        <CheckCircle2 size={16} /> Tarea Completa
      </Button>
    </div>
  </DialogContent>
</Dialog>

{/* --- MODAL 2: ELIMINAR (ROJO) --- */}
<Dialog>
  <DialogTrigger asChild>
    <Button size="sm" variant="outline" className="flex-1 border-red-100 text-red-500 hover:bg-red-50 font-bold text-[11px] h-8 px-2">
      ELIMINAR
    </Button>
  </DialogTrigger>
  
  <DialogContent className="sm:max-w-[550px] p-0 overflow-hidden border-none shadow-2xl rounded-2xl">
    {/* Título superior */}
    <DialogHeader className="p-4 border-b bg-white">
      <DialogTitle className="text-sm font-bold text-slate-700">Tarea Asignada</DialogTitle>
    </DialogHeader>

    <div className="p-6 space-y-6 bg-white">
      {/* Banner del Empleado - Color Rosa/Rojo Suave exacto */}
      <div className="bg-[#fee2e2] p-4 rounded-xl flex items-center gap-4 border border-red-100">
        <Avatar className="h-12 w-12 border-2 border-white shadow-sm">
          <AvatarImage src="https://github.com/shadcn.png" />
          <AvatarFallback>LN</AvatarFallback>
        </Avatar>
        <div>
          <h4 className="font-black text-slate-800 text-xl leading-none">Leonardo</h4>
          <p className="text-sm font-bold text-slate-500 mt-1 uppercase tracking-tight">
            ID: 45092 • Depto. Operaciones
          </p>
        </div>
      </div>

      {/* Info de la tarea y Fecha alineada a la derecha */}
      <div className="flex justify-between items-start">
        <div className="space-y-1">
          <label className="text-xs font-black text-slate-800 uppercase tracking-wider">Trabajo a Realizar</label>
        </div>
        <div className="text-right space-y-1">
          <label className="text-xs font-bold text-slate-400 uppercase tracking-tighter">FECHA SOLICITADA</label>
          <div className="flex items-center gap-1 text-sm font-bold text-[#004a99]">
             <CalendarIcon size={14} className="text-blue-500" /> 04/01/2025
          </div>
        </div>
      </div>

      {/* Descripción */}
      <div className="space-y-2 mt-[-10px]">
        <label className="text-xs font-black text-slate-300 uppercase tracking-widest">DESCRIPCIÓN</label>
        <p className="text-base text-slate-500 font-medium border-l-2 border-slate-100 pl-3 py-1">
          {tarea.descripcion}
        </p>
      </div>

      {/* Comentario del supervisor */}
      <div className="space-y-2">
        <label className="text-xs font-black text-slate-300 uppercase tracking-wider">
          Comentario del supervisor <span className="lowercase font-normal text-slate-300">(Opcional)</span>
        </label>
        <div className="w-full min-h-[100px] p-4 text-base bg-[#f8fafc] border border-slate-100 rounded-lg text-slate-400 italic">
          Ahora realiza 1000000000 más
        </div>
      </div>
    </div>

    {/* Footer con los botones del diseño */}
    <div className="p-4 bg-white flex justify-end gap-3 border-t">
      <Button 
        variant="ghost" 
        className="bg-[#dfe7ef] hover:bg-[#cfd9e5] text-slate-600 font-bold text-sm px-8 h-11 rounded-lg"
      >
        Cancelar
      </Button>
      <Button 
        className="bg-[#ff0000] hover:bg-red-700 text-white font-bold text-sm px-6 h-11 gap-2 rounded-lg shadow-md shadow-red-200"
      >
        <Trash2 size={16} /> Eliminar tarea
      </Button>
    </div>
  </DialogContent>
</Dialog>

              </CardFooter>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}

function DialogFooter({ children, className }: { children: React.ReactNode, className?: string }) {
  return <div className={`flex flex-col-reverse sm:flex-row sm:space-x-2 ${className}`}>{children}</div>
}