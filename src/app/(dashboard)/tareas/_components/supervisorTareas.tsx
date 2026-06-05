"use client"
import * as React from "react"
import {
  Search, Plus, AppWindow,
} from "lucide-react"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useRouter } from "next/navigation"

// --- DATOS MOCK ---
const empleadosMock = [
  { id: "29481", nombre: "Angela Moss", cargo: "Analista de Operaciones", tareas: 5, avatar: "https://i.pravatar.cc/150?u=angela" },
  { id: "30122", nombre: "Daniel Enrique", cargo: "Desarrollador Senior", tareas: 10, avatar: "https://i.pravatar.cc/150?u=daniel" },
  { id: "28554", nombre: "Angela Moss", cargo: "Soporte Técnico", tareas: 10, avatar: "https://i.pravatar.cc/150?u=angela1" },
  { id: "27651", nombre: "Angela Moss", cargo: "Soporte Técnico", tareas: 10, avatar: "https://i.pravatar.cc/150?u=angela2" },
  { id: "26432", nombre: "Angela Moss", cargo: "Soporte Técnico", tareas: 10, avatar: "https://i.pravatar.cc/150?u=angela3" },
  { id: "25321", nombre: "Angela Moss", cargo: "Analista de Operaciones", tareas: 5, avatar: "https://i.pravatar.cc/150?u=angela4" },
  { id: "24110", nombre: "Angela Moss", cargo: "Desarrollador Senior", tareas: 5, avatar: "https://i.pravatar.cc/150?u=angela5" },
  { id: "23009", nombre: "Angela Moss", cargo: "Soporte Técnico", tareas: 5, avatar: "https://i.pravatar.cc/150?u=angela6" },
  { id: "22008", nombre: "Angela Moss", cargo: "Soporte Técnico", tareas: 5, avatar: "https://i.pravatar.cc/150?u=angela7" },
  { id: "21007", nombre: "Angela Moss", cargo: "Soporte Técnico", tareas: 5, avatar: "https://i.pravatar.cc/150?u=angela8" },
];

export function SupervisorTareas() {
  const router = useRouter()
  return (
    <div className="max-w-[1300px] mx-auto p-4 space-y-5 animate-in fade-in duration-500">

      {/* HEADER DE LA VISTA COMPACTO */}
      <div className="flex justify-between items-end border-b pb-4 border-white/10">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-white/10 backdrop-blur-md rounded-lg text-white border border-white/10 shadow-md">
            <AppWindow size={22} />
          </div>
          <div>
            <h1 className="text-2xl font-black text-[#40a9ff] uppercase tracking-tighter drop-shadow-sm leading-none">
              ASIGNAR TAREAS
            </h1>
            <p className="text-[10px] font-bold text-slate-700 italic opacity-80 mt-1 uppercase tracking-wider">
              Asiga labores a los Asesores • Gestión de Operaciones
            </p>
          </div>
        </div>
        <div className="text-right">
          <h3 className="text-2xl font-black text-[#40a9ff] drop-shadow-sm leading-none">8:45 AM</h3>
          <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mt-0.5">20 de febrero del 2026</p>
        </div>
      </div>

      {/* FILTROS MÁS PEQUEÑOS */}
      <div className="flex items-center gap-2 p-3 bg-white/20 backdrop-blur-xl rounded-xl border border-white/40 shadow-lg">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
          <Input
            placeholder="Angela Moss"
            className="h-9 pl-10 bg-white border-slate-200 rounded-lg font-medium text-xs text-slate-600 shadow-inner"
          />
        </div>

        <Select>
          <SelectTrigger className="w-[160px] h-9 bg-white border-slate-200 rounded-lg text-xs font-bold text-slate-600">
            <SelectValue placeholder="Cargo" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="analista">Analista</SelectItem>
            <SelectItem value="dev">Desarrollador</SelectItem>
          </SelectContent>
        </Select>

        <Select>
          <SelectTrigger className="w-[160px] h-9 bg-white border-slate-200 rounded-lg text-xs font-bold text-slate-600">
            <SelectValue placeholder="Empleado" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="angela">Angela Moss</SelectItem>
            <SelectItem value="daniel">Daniel Enrique</SelectItem>
          </SelectContent>
        </Select>

        <Button
          onClick={() => router.push('/tareas/asignarTarea')}
          className="h-9 px-6 bg-[#0061BD] ..."
        >
          <Plus size={16} /> ASIGNAR TAREA
        </Button>
      </div>

      {/* GRID DE EMPLEADOS COMPACTO */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
        {empleadosMock.map((emp, i) => (
          <EmpleadoCard key={i} emp={emp} />
        ))}
      </div>
    </div>
  )
}

function EmpleadoCard({ emp }: { emp: any }) {
  const router = useRouter()
  return (
    <Card className="p-4 border-none bg-white rounded-[1.5rem] shadow-lg flex flex-col items-center gap-3 transition-all hover:translate-y-[-3px] hover:shadow-xl">
      <div className="relative">
        <Avatar className="h-20 w-20 rounded-[1.2rem] border-2 border-slate-50 shadow-sm overflow-hidden">
          <AvatarImage src={emp.avatar} className="object-cover" />
          <AvatarFallback className="bg-slate-100 text-slate-400 font-bold text-xs">{emp.nombre[0]}</AvatarFallback>
        </Avatar>
      </div>

      <div className="text-center space-y-0.5">
        <h3 className="text-[13px] font-black text-slate-800 uppercase tracking-tighter leading-tight">
          {emp.nombre}
        </h3>
        <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{emp.tareas} tareas</p>
      </div>

      <div className="flex items-center gap-1.5 w-full pt-1">
        <Button
          onClick={() => router.push('/tareas/listado')}
          className="h-8 ..."
        >
          Ver Tareas
        </Button>
        <Button size="icon" className="h-8 w-8 bg-[#0061BD] hover:bg-[#00529D] text-white rounded-md shadow-sm shrink-0">
          <Plus size={14} />
        </Button>
      </div>
    </Card>
  )
}