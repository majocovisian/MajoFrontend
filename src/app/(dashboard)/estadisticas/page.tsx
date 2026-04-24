"use client"
import * as React from "react"
import { Users, Search, Eraser, Edit2, ChevronLeft, ChevronRight, Pencil, Clock, XCircle } from "lucide-react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"

export default function EstadisticasPage() {
  
  // VARIABLE PARA EL BACKEND: Reemplaza esto con tu consulta SQL más adelante
  const dataCalendario = [
    { dia: 2, valor: "6:48", tipo: "asistencia" },
    { dia: 8, valor: "FALTA", tipo: "tardanza" }, 
    { dia: 15, valor: "FALTA", tipo: "falta" },   
    { dia: 16, valor: "FALTA", tipo: "falta", hoy: true }, 
    { dia: 17, valor: "6:30", tipo: "asistencia", subtexto: "Familia Mendoza" },
  ];

  return (   
    <div className="relative h-screen w-full px-6 md:px-10 py-7 font-inter overflow-hidden flex flex-col bg-transparent">
      <div className="relative z-10 max-w-7xl mx-auto space-y-2 h-full flex flex-col w-full">
        
        {/* ENCABEZADO*/}
        <div className="flex justify-between items-center border-b pb-2 border-white/20">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/10 backdrop-blur-md rounded-lg text-white border border-white/20 shadow-md">
              <Users size={20} />
            </div>
            <div>
              <h2 className="text-2xl font-black text-[#40a9ff] uppercase tracking-tighter drop-shadow-md">
                Estadísticas
              </h2>
              <p className="text-[10px] font-bold text-white italic opacity-80">Gestiona las estadisticas de empleados</p>
            </div>
          </div>
          <div className="text-right">
            <h3 className="text-xl font-black text-[#40a9ff] drop-shadow-md leading-none">9:00 AM</h3>
            <p className="text-[8px] font-black text-white/60 uppercase tracking-widest mt-1">20 de febrero del 2026</p>
          </div>
        </div>

        {/* FILTROS MINI */}
        <div className="bg-white/95 rounded-xl p-2 shadow-md border border-white/40 shrink-0">
          <div className="flex flex-wrap items-center gap-2">
            <div className="grid grid-cols-4 gap-2 flex-1">
              {["Tipo de Empleado", "Cargo", "Área", "Empleado"].map((f) => (
                <Select key={f}>
                  <SelectTrigger className="h-7 text-[9px] font-bold text-slate-400 rounded-md border-slate-100 bg-slate-50/50 uppercase">
                    <SelectValue placeholder={f} />
                  </SelectTrigger>
                  <SelectContent><SelectItem value="d">DEMO</SelectItem></SelectContent>
                </Select>
              ))}
            </div>
            <div className="flex items-center gap-1">
              <div className="grid grid-cols-3 gap-1">
                {["Año", "Mes", "Día"].map(f => (
                  <Select key={f}><SelectTrigger className="h-7 w-[60px] text-[9px] font-bold text-slate-400 border-none bg-slate-50/50"><SelectValue placeholder={f} /></SelectTrigger></Select>
                ))}
              </div>
              <div className="px-2 h-7 bg-slate-50/50 border border-slate-100 rounded-md text-[8px] font-bold text-slate-400 flex items-center">01/01/25</div>
            </div>
          </div>
        </div>

        {/* ESTADÍSTICAS DE HOY - REDUCIDAS */}
<div className="grid grid-cols-5 gap-3 shrink-0">
  {[
    { t: "ASISTENCIAS", v: "20", i: <Users size={16} className="text-blue-500/70" /> },
    { t: "TARDANZAS", v: "1", i: <Clock size={16} className="text-amber-500/70" /> },
    { t: "FALTAS", v: "3", i: <XCircle size={16} className="text-red-500/70" /> },
    { t: "T. TARDANZA", v: "01:05", i: <Clock size={16} className="text-cyan-500/70" /> },
    { t: "T. BAÑO", v: "2:44", i: <Users size={16} className="text-purple-500/70" /> },
  ].map((s, idx) => (
    <Card key={idx} className="border-none shadow-md rounded-2xl p-2 bg-white/95 flex flex-col items-center justify-center text-center transition-all hover:shadow-lg">
      {/* Título superior más pequeño */}
      <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">
        {s.t}
      </span>
      
      {/* Valor numérico central reducido */}
      <span className="text-2xl font-black text-slate-800 leading-none tracking-tighter">
        {s.v}
      </span>
      
      {/* Icono inferior reducido */}
      <div className="mt-1">
        {s.i}
      </div>
    </Card>
  ))}
</div>

        {/* CALENDARIO FUNCIONAL - CORRECCIÓN DE FONDO Y DISEÑO */}
<div className="bg-white rounded-xl shadow-xl border border-white/50 overflow-hidden flex flex-col shrink-0">
  
  {/* Cabecera del Calendario (Mes y Tabs) */}
  <div className="p-2 border-b border-slate-100 flex justify-between items-center bg-white shrink-0">
    <div className="flex items-center gap-2">
      <Button variant="ghost" size="icon" className="h-6 w-6 text-slate-400"><ChevronLeft size={16}/></Button>
      <span className="text-xs font-black text-slate-700 uppercase">Octubre 2025</span>
      <Button variant="ghost" size="icon" className="h-6 w-6 text-slate-400"><ChevronRight size={16}/></Button>
    </div>
    <Tabs defaultValue="mes" className="h-6">
      <TabsList className="bg-slate-100 h-6 p-0.5 rounded-md">
        {["Día", "Semana", "Mes", "Tri"].map(tab => (
          <TabsTrigger key={tab} value={tab.toLowerCase()} className="h-5 px-3 text-[8px] font-black data-[state=active]:bg-white data-[state=active]:text-[#004a99]">{tab}</TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  </div>

  {/* Días de la semana */}
  <div className="grid grid-cols-7 bg-slate-50/50 border-b border-slate-100 uppercase shrink-0">
    {["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"].map(d => (
      <div key={d} className="text-center py-1 text-[8px] font-black text-slate-300 tracking-widest">{d}</div>
    ))}
  </div>

  {/* GRID DE DÍAS - AQUÍ ESTÁ EL ARREGLO */}
  <div className="grid grid-cols-7 divide-x divide-y divide-slate-100 bg-white">
    {Array.from({ length: 35 }).map((_, i) => {
        const dia = i - 1; 
        const esDiaValido = dia > 0 && dia <= 31;
        const info = dataCalendario.find(d => d.dia === dia);

        return (
          <div 
            key={i} 
            className={`p-1 hover:bg-slate-50 transition-all relative flex flex-col group ${info?.hoy ? 'bg-sky-50/50 ring-1 ring-inset ring-sky-100' : 'bg-white'}`}
            style={{ height: '50px' }} // Altura fija para que no se vea estirado ni pegado
          >
            <div className="flex justify-between items-start w-full leading-none">
                <span className={`text-[9px] font-bold ${info?.hoy ? 'text-sky-600' : 'text-slate-300'}`}>
                    {esDiaValido ? dia : ""}
                </span>
                {esDiaValido && (
                    <button className="opacity-0 group-hover:opacity-100 transition-opacity text-slate-400 hover:text-amber-500">
                        <Pencil size={10} />
                    </button>
                )}
            </div>

            {/* Contenido centrado verticalmente para que no se pegue al fondo */}
            <div className="w-full mt-1">
                {info && (
                    <div className={`text-[7px] font-black rounded-sm text-center py-0.5 uppercase tracking-tighter shadow-sm
                        ${info.tipo === 'asistencia' ? 'bg-green-100 text-green-700 border border-green-200' : ''}
                        ${info.tipo === 'tardanza' ? 'bg-amber-100 text-amber-600 border border-amber-200' : ''}
                        ${info.tipo === 'falta' ? 'bg-red-100 text-red-600 border border-red-200' : ''}`}>
                        {info.valor}
                    </div>
                )}
            </div>
          </div>
        );
    })}
  </div>
</div>
      </div>
    </div>
  )
}