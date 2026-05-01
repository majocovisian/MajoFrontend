"use client"
import * as React from "react"
import { 
  Search, Plus, AppWindow, Calendar, Trash2, CheckCircle2, LayoutGrid, X, AlertCircle
} from "lucide-react"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { useRouter } from "next/navigation"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"

// --- DATOS MOCK ---
const pendientesMock = [
  { id: 1, admin: "José Carlos Mariátegui", tarea: "Vaya a comprarme una coca-cola", fecha: "2025-04-01 - 2025-12-31" },
  { id: 2, admin: "José Carlos Mariátegui", tarea: "Averiguar si keneth dará una play", fecha: "2025-04-01 - 2025-12-31" },
  { id: 3, admin: "José Carlos Mariátegui", tarea: "Registra lo nuevos usuarios", fecha: "2025-04-01 - 2025-12-31" },
];

const empleadosMock = [
  { id: "29481", nombre: "Angela Moss", tareas: 5, avatar: "https://i.pravatar.cc/150?u=angela" },
  { id: "30122", nombre: "Daniel Enrique", tareas: 10, avatar: "https://i.pravatar.cc/150?u=daniel" },
  { id: "28554", nombre: "Angela Moss", tareas: 10, avatar: "https://i.pravatar.cc/150?u=a1" },
  { id: "27651", nombre: "Angela Moss", tareas: 10, avatar: "https://i.pravatar.cc/150?u=a2" },
  { id: "26432", nombre: "Angela Moss", tareas: 10, avatar: "https://i.pravatar.cc/150?u=a3" },
];

export function AdminTareas() {
  const router = useRouter();
  
  // Estado para los modales de acción rápida (Superior)
  const [modalConfig, setModalConfig] = React.useState<{
    isOpen: boolean;
    type: 'completar' | 'eliminar';
    tarea: any;
  }>({
    isOpen: false,
    type: 'completar',
    tarea: null
  });

  const cerrarModal = () => setModalConfig({ ...modalConfig, isOpen: false });

  return (
    <div className="max-w-[1400px] mx-auto p-4 space-y-5 animate-in fade-in duration-500">
      
      {/* HEADER SUPERIOR */}
      <div className="flex justify-between items-center border-b pb-3 border-white/10">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-white/10 backdrop-blur-md rounded-lg text-white border border-white/10">
            <LayoutGrid size={22} />
          </div>
          <div>
            <h1 className="text-2xl font-black text-[#40a9ff] uppercase tracking-tighter leading-none">
              ASIGNAR TAREAS
            </h1>
            <p className="text-[10px] font-bold text-slate-200 opacity-80 mt-1 uppercase tracking-wider">
              Asiga labores a los Asesores
            </p>
          </div>
        </div>
        <div className="text-right">
          <h3 className="text-2xl font-black text-[#40a9ff] leading-none">8:45 AM</h3>
          <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mt-0.5">20 de febrero del 2026</p>
        </div>
      </div>

      {/* SECCIÓN SUPERIOR: TAREAS PENDIENTES */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {pendientesMock.map((p) => (
          <Card key={p.id} className="p-4 bg-white rounded-xl shadow-lg border-none flex flex-col gap-3">
            <div className="flex justify-between items-start">
              <div className="space-y-0.5">
                <h4 className="text-[13px] font-black text-slate-800">{p.admin}</h4>
                <p className="text-[11px] text-slate-500 font-medium leading-tight">{p.tarea}</p>
              </div>
              <Badge className="bg-amber-100 text-amber-600 border-none text-[9px] font-black px-2">Pendiente</Badge>
            </div>
            
            <div className="flex items-center justify-between mt-auto pt-2 border-t border-slate-50">
              <div className="flex items-center gap-1.5 text-slate-400">
                <Calendar size={12} />
                <span className="text-[9px] font-bold">{p.fecha}</span>
              </div>
              <div className="flex gap-1.5">
                <Button 
                  onClick={() => setModalConfig({ isOpen: true, type: 'completar', tarea: p })}
                  className="h-6 px-3 bg-emerald-100 hover:bg-emerald-200 text-emerald-600 text-[9px] font-black rounded-md border-none shadow-none"
                >
                  Terminado
                </Button>
                <Button 
                  onClick={() => setModalConfig({ isOpen: true, type: 'eliminar', tarea: p })}
                  className="h-6 px-3 bg-red-100 hover:bg-red-200 text-red-600 text-[9px] font-black rounded-md border-none shadow-none"
                >
                  Eliminar
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <div className="h-[1px] bg-white/10 w-full my-2" />

      {/* FILTROS Y BOTÓN ASIGNAR */}
      <div className="flex items-center gap-2 p-3 bg-white/10 backdrop-blur-md rounded-xl border border-white/10 shadow-lg">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300" size={16} />
          <Input 
            placeholder="Buscar..." 
            className="h-9 pl-10 bg-white border-none rounded-lg text-xs text-slate-600 shadow-inner" 
          />
        </div>
        <Select>
          <SelectTrigger className="w-[160px] h-9 bg-white border-none rounded-lg text-xs font-bold text-slate-600">
            <SelectValue placeholder="Cargo" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="analista">Analista</SelectItem>
          </SelectContent>
        </Select>
        <Select>
          <SelectTrigger className="w-[160px] h-9 bg-white border-none rounded-lg text-xs font-bold text-slate-600">
            <SelectValue placeholder="Empleado" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="angela">Angela Moss</SelectItem>
          </SelectContent>
        </Select>
        <Button 
          onClick={() => router.push('/tareas/asignarTarea')}
          className="h-9 px-6 bg-[#0061BD] hover:bg-[#00529D] text-white font-black rounded-lg gap-2 shadow-md uppercase text-[10px] active:scale-95 transition-all"
        >
          <Plus size={16} /> Asignar Tarea
        </Button>
      </div>

      {/* GRID EMPLEADOS */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {empleadosMock.map((emp, i) => (
          <Card key={i} className="p-4 border-none bg-white rounded-[1.5rem] shadow-lg flex flex-col items-center gap-3 transition-all hover:translate-y-[-3px]">
            <Avatar className="h-20 w-20 rounded-[1.2rem] border-2 border-slate-50 shadow-sm overflow-hidden">
              <AvatarImage src={emp.avatar} className="object-cover" />
              <AvatarFallback className="bg-slate-100 text-slate-400 font-bold text-xs">{emp.nombre[0]}</AvatarFallback>
            </Avatar>
            <div className="text-center space-y-0.5">
              <h3 className="text-[13px] font-black text-slate-800 uppercase tracking-tighter leading-tight">{emp.nombre}</h3>
              <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{emp.tareas} tareas asignadas</p>
            </div>
            <div className="flex items-center gap-2 w-full pt-1">
              <Button 
                onClick={() => router.push('/tareas/listado')}
                className="flex-1 h-8 bg-[#0061BD] hover:bg-[#00529D] text-white font-black rounded-md text-[9px] uppercase tracking-tighter active:scale-95 transition-all"
              >
                Ver Tareas
              </Button>
              <Button 
                onClick={() => router.push('/tareas/asignarTarea')}
                size="icon" 
                className="h-8 w-8 bg-[#0061BD] hover:bg-[#00529D] text-white rounded-md shadow-sm shrink-0 active:scale-95 transition-all"
              >
                <Plus size={14} />
              </Button>
            </div>
          </Card>
        ))}
      </div>

      {/* MODAL DE ACCIÓN (REUTILIZADO) */}
      <Dialog open={modalConfig.isOpen} onOpenChange={cerrarModal}>
        <DialogContent className="max-w-[500px] p-0 overflow-hidden border-none rounded-xl shadow-2xl animate-in fade-in zoom-in-95 duration-200">
          <DialogHeader className="px-6 py-4 border-b border-slate-50 flex flex-row items-center justify-between bg-white">
            <DialogTitle className="text-[16px] font-extrabold text-slate-800">Tarea Asignada</DialogTitle>
            <button onClick={cerrarModal} className="text-slate-400 hover:text-slate-600 outline-none"><X size={20} /></button>
          </DialogHeader>

          <div className="p-6 space-y-5">
            <div className={`p-4 rounded-xl flex items-center gap-4 ${modalConfig.type === 'completar' ? 'bg-[#bbf7d0]/50' : 'bg-[#fee2e2]/60'}`}>
              <Avatar className="h-14 w-14 border-2 border-white shadow-sm">
                <AvatarImage src="https://avatar.iran.liara.run/public/31" />
                <AvatarFallback className="bg-slate-200 text-slate-600 font-bold text-xl">L</AvatarFallback>
              </Avatar>
              <div className="space-y-0.5">
                <h3 className="text-[17px] font-black text-slate-800 leading-tight">Leonardo</h3>
                <p className="text-[11px] font-bold text-slate-500 uppercase tracking-tighter opacity-70">ID: 45092 • Depto. Operaciones</p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex justify-between items-end px-1">
                <span className="text-[12px] font-black text-slate-700 uppercase">Trabajo a Realizar</span>
                <div className="text-right">
                  <p className="text-[8px] font-black text-slate-300 uppercase tracking-widest leading-none mb-1">Fecha solicitada</p>
                  <div className="flex items-center gap-1.5 text-[#40a9ff] font-bold text-[11px]"><Calendar size={14} /> 04/01/2025</div>
                </div>
              </div>
              <div className="relative pl-4 border-l-2 border-blue-100 py-1 text-[12px] text-slate-500 font-medium">
                {modalConfig.tarea?.tarea || "Carga de registros en el sistema"}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[12px] font-black text-slate-700 uppercase">Comentario del supervisor</label>
              <Textarea placeholder="Añade un comentario..." className="min-h-[80px] bg-slate-50/50 border-slate-100 text-[12px] resize-none shadow-none" />
            </div>
          </div>

          <DialogFooter className="px-6 py-5 bg-white flex flex-row items-center justify-end gap-3 border-t border-slate-50">
            <Button variant="ghost" onClick={cerrarModal} className="h-10 px-8 bg-[#e2e8f0] text-slate-700 font-black text-[12px] rounded-lg">Cancelar</Button>
            <Button className={`h-10 px-8 font-black text-[12px] rounded-lg flex items-center gap-2 shadow-lg ${modalConfig.type === 'completar' ? 'bg-[#059669] text-white' : 'bg-red-600 text-white'}`}>
              {modalConfig.type === 'completar' ? <><CheckCircle2 size={16} /> Tarea Completa</> : <><AlertCircle size={16} /> Eliminar tarea</>}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

    </div>
  )
}