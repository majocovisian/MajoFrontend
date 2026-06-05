"use client"
import * as React from "react"
import { 
  LayoutGrid, Calendar, CheckCircle2, Clock, X, AlertCircle 
} from "lucide-react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

// --- DATOS MOCK ---
const misTareasMock = [
  { id: 1, admin: "José Carlos Mariátegui", titulo: "Terminar Registros", fecha: "2025-04-01 - 2025-12-31" },
  { id: 2, admin: "José Carlos Mariátegui", titulo: "Averiguar si keneth dará una play", fecha: "2025-04-01 - 2025-12-31" },
  { id: 3, admin: "José Carlos Mariátegui", titulo: "Registra lo nuevos usuarios", fecha: "2025-04-01 - 2025-12-31" },
];

export function EmpleadoTareas() {
  // Estado para controlar el modal
  const [modalData, setModalData] = React.useState<{
    isOpen: boolean;
    type: 'completar' | 'eliminar';
    tarea: any;
  }>({
    isOpen: false,
    type: 'completar',
    tarea: null
  });

  const abrirModal = (tarea: any, type: 'completar' | 'eliminar') => {
    setModalData({ isOpen: true, type, tarea });
  };

  const cerrarModal = () => {
    setModalData({ ...modalData, isOpen: false });
  };

  return (
    <div className="max-w-[1200px] mx-auto p-6 space-y-6 animate-in fade-in duration-500">
      
      {/* HEADER */}
      <div className="flex justify-between items-center border-b pb-4 border-white/10">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-white/10 backdrop-blur-md rounded-xl text-white border border-white/10 shadow-lg">
            <LayoutGrid size={24} />
          </div>
          <div>
            <h1 className="text-3xl font-black text-[#40a9ff] uppercase tracking-tighter drop-shadow-md leading-none">
              MIS TAREAS
            </h1>
            <p className="text-[12px] font-bold text-slate-200 opacity-80 mt-1 uppercase tracking-widest">
              Lista de tareas por realizar
            </p>
          </div>
        </div>
        <div className="text-right">
          <h3 className="text-3xl font-black text-[#40a9ff] drop-shadow-md leading-none">8:45 AM</h3>
          <p className="text-[10px] font-bold text-white uppercase tracking-widest mt-1">20 de febrero del 2026</p>
        </div>
      </div>

      {/* GRID DE CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
        {misTareasMock.map((tarea) => (
          <Card key={tarea.id} className="p-5 bg-white rounded-2xl shadow-2xl border-none flex flex-col gap-4 transition-all hover:scale-[1.02]">
            <div className="flex justify-between items-start">
              <div className="space-y-1">
                <h4 className="text-[15px] font-black text-slate-800 leading-tight">{tarea.admin}</h4>
                <p className="text-[13px] text-slate-500 font-medium italic">{tarea.titulo}</p>
              </div>
              <Badge className="bg-amber-50 text-amber-500 border border-amber-100 text-[10px] font-black px-2.5 py-0.5 rounded-lg shadow-none">
                Pendiente
              </Badge>
            </div>
            
            <div className="flex flex-col gap-4 pt-3 border-t border-slate-50">
              <div className="flex items-center gap-2 text-slate-400">
                <Calendar size={14} className="text-[#40a9ff]" />
                <span className="text-[11px] font-bold tracking-tight">{tarea.fecha}</span>
              </div>
              
              <div className="flex gap-2">
                <Button 
                  onClick={() => abrirModal(tarea, 'completar')}
                  className="flex-1 h-9 bg-[#dcfce7] hover:bg-[#bbf7d0] text-[#15803d] text-[11px] font-black rounded-xl border-none shadow-sm uppercase tracking-tighter"
                >
                  Terminado
                </Button>
                <Button 
                  onClick={() => abrirModal(tarea, 'eliminar')}
                  className="flex-1 h-9 bg-[#fee2e2] hover:bg-[#fecaca] text-[#b91c1c] text-[11px] font-black rounded-xl border-none shadow-sm uppercase tracking-tighter"
                >
                  Eliminar
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* MODAL DE ACCIÓN (Terminado / Eliminar) */}
      <Dialog open={modalData.isOpen} onOpenChange={cerrarModal}>
        <DialogContent className="max-w-[500px] p-0 overflow-hidden border-none rounded-xl shadow-2xl animate-in fade-in zoom-in-95 duration-200">
          
          <DialogHeader className="px-6 py-4 border-b border-slate-50 flex flex-row items-center justify-between bg-white">
            <DialogTitle className="text-[16px] font-extrabold text-slate-800">
              Tarea Asignada
            </DialogTitle>
          </DialogHeader>

          <div className="p-6 space-y-5">
            {/* Banner Dinámico */}
            <div className={`p-4 rounded-xl flex items-center gap-4 ${
              modalData.type === 'completar' ? 'bg-[#bbf7d0]/50' : 'bg-[#fee2e2]/60'
            }`}>
              <Avatar className="h-14 w-14 border-2 border-white shadow-sm">
                <AvatarImage src="https://avatar.iran.liara.run/public/31" />
                <AvatarFallback className="bg-slate-200 text-slate-600 font-bold text-xl">L</AvatarFallback>
              </Avatar>
              <div className="space-y-0.5">
                <h3 className="text-[17px] font-black text-slate-800 leading-tight">Leonardo</h3>
                <p className="text-[11px] font-bold text-slate-500 uppercase tracking-tighter opacity-70">
                  ID: 45092 • Depto. Operaciones
                </p>
              </div>
            </div>

            {/* Info Tarea */}
            <div className="space-y-4">
              <div className="flex justify-between items-end px-1">
                <span className="text-[12px] font-black text-slate-700 uppercase">Trabajo a Realizar</span>
                <div className="text-right">
                  <p className="text-[8px] font-black text-slate-300 uppercase tracking-widest leading-none mb-1">Fecha solicitada</p>
                  <div className="flex items-center gap-1.5 text-[#40a9ff] font-bold text-[11px]">
                    <Calendar size={14} /> 04/01/2025
                  </div>
                </div>
              </div>

              <div className="relative pl-4 border-l-2 border-blue-100 py-1">
                <p className="text-[10px] font-black text-slate-300 uppercase mb-1 tracking-tighter">Descripción</p>
                <p className="text-[12px] text-slate-500 font-medium leading-relaxed">
                  {modalData.tarea?.titulo || "Carga de registros en el sistema"}
                </p>
              </div>
            </div>

            {/* Comentarios */}
            <div className="space-y-2">
              <label className="text-[12px] font-black text-slate-700 uppercase">
                Comentario del supervisor <span className="text-slate-300 font-medium lowercase">(Opcional)</span>
              </label>
              <Textarea 
                placeholder="Añade un comentario sobre la entrega..." 
                className="min-h-[80px] bg-slate-50/50 border-slate-100 text-[12px] text-slate-600 focus-visible:ring-[#40a9ff] resize-none shadow-none"
              />
            </div>
          </div>

          <DialogFooter className="px-6 py-5 bg-white flex flex-row items-center justify-end gap-3 shrink-0">
            <Button 
              variant="ghost" 
              onClick={cerrarModal}
              className="h-10 px-8 bg-[#e2e8f0] hover:bg-[#cbd5e1] text-slate-700 font-black text-[12px] rounded-lg shadow-none"
            >
              Cancelar
            </Button>
            <Button 
              className={`h-10 px-8 font-black text-[12px] rounded-lg flex items-center gap-2 shadow-lg transition-all active:scale-95 ${
                modalData.type === 'completar' 
                  ? 'bg-[#059669] hover:bg-[#047857] text-white' 
                  : 'bg-red-600 hover:bg-red-700 text-white'
              }`}
            >
              {modalData.type === 'completar' ? (
                <><CheckCircle2 size={16} /> Tarea Completa</>
              ) : (
                <><AlertCircle size={16} /> Eliminar tarea</>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}