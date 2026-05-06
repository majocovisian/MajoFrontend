"use client"
import * as React from "react"
import { useState, useEffect } from "react"
import { Users, Search, Eraser, Edit2, ChevronLeft, ChevronRight, Pencil, Clock, XCircle } from "lucide-react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Separator } from "@/components/ui/separator"
import { Input } from "@/components/ui/input"

export default function EstadisticasPage() {
  const [currentTime, setCurrentTime] = useState(new Date())
  const [showStats, setShowStats] = useState(false)

  useEffect(() => {
    const clock = setInterval(() => setCurrentTime(new Date()), 1000)
    return () => clearInterval(clock)
  }, [])

  const formattedTime = currentTime.toLocaleTimeString("es-PE", { hour: "2-digit", minute: "2-digit", hour12: true })
  const formattedDate = currentTime.toLocaleDateString("es-PE", { weekday: "long", day: "numeric", month: "long", year: "numeric" })

  // VARIABLE PARA EL BACKEND: Reemplaza esto con tu consulta SQL más adelante
  const dataCalendario = [
    { dia: 2, valor: "6:48", tipo: "asistencia" },
    { dia: 8, valor: "FALTA", tipo: "tardanza" },
    { dia: 15, valor: "FALTA", tipo: "falta" },
    { dia: 16, valor: "FALTA", tipo: "falta", hoy: true },
    { dia: 17, valor: "6:30", tipo: "asistencia", subtexto: "Familia Mendoza" },
  ];

  return (
    <div className="w-full min-h-[calc(100vh-1rem)] p-5 md:p-8 flex flex-col gap-5 font-inter">

      {/* ── HEADER ── */}
      <header className="flex flex-wrap justify-between items-start gap-4">
        <div className="space-y-1">
          <h1 className="text-3xl font-black tracking-tighter uppercase text-[#004a99] leading-none">
            Estadísticas
          </h1>
          <p className="text-sm text-slate-500 font-medium">
            Panel de análisis — <span className="font-black text-[#0061bd]">Keneth David</span>
          </p>
        </div>
        <div className="text-right">
          <p className="text-3xl font-black text-[#004a99] leading-none tabular-nums">{formattedTime}</p>
          <p className="text-[11px] font-bold text-black mt-1 capitalize">{formattedDate}</p>
        </div>
      </header>

      <Separator className="bg-slate-200" />

      {/* ── FILTRO EN CASCADA ── */}
      <Card className="border-none shadow-md rounded-md p-5 bg-white overflow-hidden">
        <div className="flex flex-col gap-5">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-800">Filtros de Búsqueda</h3>
            <div className="flex gap-2">
              <Button onClick={() => setShowStats(true)} className="bg-[#004a99] hover:bg-[#0061bd] text-white font-black text-[10px] px-6 h-8 rounded-md shadow-sm uppercase">
                Aplicar Filtro
              </Button>
              <Button onClick={() => setShowStats(false)} variant="outline" className="text-slate-500 font-black text-[10px] px-6 h-8 rounded-md border-slate-200 hover:bg-slate-100 shadow-sm uppercase">
                Limpiar
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 xl:grid-cols-9 gap-3">
            <div className="space-y-1.5 w-full">
              <label className="text-[10px] font-black text-slate-500 uppercase ml-1">Tipo Empleado</label>
              <Select><SelectTrigger className="w-full bg-slate-50 border-slate-200 text-xs font-semibold text-slate-600 shadow-sm h-9 rounded-md"><SelectValue placeholder="Seleccione..." /></SelectTrigger></Select>
            </div>
            <div className="space-y-1.5 w-full">
              <label className="text-[10px] font-black text-slate-500 uppercase ml-1">Cargo</label>
              <Select><SelectTrigger className="w-full bg-slate-50 border-slate-200 text-xs font-semibold text-slate-600 shadow-sm h-9 rounded-md"><SelectValue placeholder="Seleccione..." /></SelectTrigger></Select>
            </div>
            <div className="space-y-1.5 w-full">
              <label className="text-[10px] font-black text-slate-500 uppercase ml-1">Área</label>
              <Select><SelectTrigger className="w-full bg-slate-50 border-slate-200 text-xs font-semibold text-slate-600 shadow-sm h-9 rounded-md"><SelectValue placeholder="Seleccione..." /></SelectTrigger></Select>
            </div>
            <div className="space-y-1.5 w-full">
              <label className="text-[10px] font-black text-slate-500 uppercase ml-1">Empleado</label>
              <Select><SelectTrigger className="w-full bg-slate-50 border-slate-200 text-xs font-semibold text-slate-600 shadow-sm h-9 rounded-md"><SelectValue placeholder="Seleccione..." /></SelectTrigger></Select>
            </div>
            <div className="space-y-1.5 w-full">
              <label className="text-[10px] font-black text-slate-500 uppercase ml-1">Año</label>
              <Select><SelectTrigger className="w-full bg-slate-50 border-slate-200 text-xs font-semibold text-slate-600 shadow-sm h-9 rounded-md"><SelectValue placeholder="Seleccione..." /></SelectTrigger></Select>
            </div>
            <div className="space-y-1.5 w-full">
              <label className="text-[10px] font-black text-slate-500 uppercase ml-1">Mes</label>
              <Select><SelectTrigger className="w-full bg-slate-50 border-slate-200 text-xs font-semibold text-slate-600 shadow-sm h-9 rounded-md"><SelectValue placeholder="Seleccione..." /></SelectTrigger></Select>
            </div>
            <div className="space-y-1.5 w-full">
              <label className="text-[10px] font-black text-slate-500 uppercase ml-1">Día</label>
              <Select><SelectTrigger className="w-full bg-slate-50 border-slate-200 text-xs font-semibold text-slate-600 shadow-sm h-9 rounded-md"><SelectValue placeholder="Seleccione..." /></SelectTrigger></Select>
            </div>
            <div className="space-y-1.5 w-full">
              <label className="text-[10px] font-black text-slate-500 uppercase ml-1">Desde</label>
              <Input type="date" className="w-full bg-slate-50 border-slate-200 text-xs font-semibold shadow-sm h-9 rounded-md text-slate-600" />
            </div>
            <div className="space-y-1.5 w-full">
              <label className="text-[10px] font-black text-slate-500 uppercase ml-1">Hasta</label>
              <Input type="date" className="w-full bg-slate-50 border-slate-200 text-xs font-semibold shadow-sm h-9 rounded-md text-slate-600" />
            </div>
          </div>
        </div>
      </Card>

      {/* ESTADÍSTICAS DE HOY - REDUCIDAS */}
      {!showStats && (
        <div className="flex flex-col items-center justify-center py-24 text-slate-400 bg-slate-50 border border-dashed border-slate-200 rounded-xl">
          <Search size={48} className="mb-4 opacity-20" />
          <p className="text-sm font-semibold">Aplica un filtro para visualizar las estadísticas del empleado.</p>
        </div>
      )}

      {showStats && (
        <>
          <div className="grid grid-cols-5 gap-3 shrink-0">
        {[
          { t: "ASISTENCIAS", v: "20", i: <Users size={20} className="text-blue-500/80" /> },
          { t: "TARDANZAS", v: "1", i: <Clock size={20} className="text-amber-500/80" /> },
          { t: "FALTAS", v: "3", i: <XCircle size={20} className="text-red-500/80" /> },
          { t: "T. TARDANZA", v: "01:05", i: <Clock size={20} className="text-cyan-500/80" /> },
          { t: "T. BAÑO", v: "2:44", i: <Users size={20} className="text-purple-500/80" /> },
        ].map((s, idx) => (
          <Card key={idx} className="border-none shadow-md rounded-xl p-3 md:p-4 bg-white/95 flex flex-col justify-center transition-all hover:shadow-lg">
            {/* Título arriba */}
            <span className="text-[10px] xl:text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
              {s.t}
            </span>
            
            {/* Contenedor del número y el icono con space-between */}
            <div className="flex items-center justify-between w-full">
              <span className="text-2xl xl:text-3xl font-bold text-slate-800 leading-none tracking-tighter">
                {s.v}
              </span>
              <div className="p-1.5 md:p-2 rounded-full bg-slate-50 border border-slate-100 flex-shrink-0">
                {s.i}
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* CALENDARIO FUNCIONAL - CORRECCIÓN DE FONDO Y DISEÑO */}
      <div className="bg-white rounded-xl shadow-xl border border-slate-200 overflow-hidden flex flex-col flex-1 min-h-[400px]">

        {/* Cabecera del Calendario (Mes y Tabs) */}
        <div className="p-3 border-b border-slate-100 flex justify-between items-center bg-white shrink-0">
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-slate-700"><ChevronLeft size={20} /></Button>
            <span className="text-sm font-black text-slate-700 uppercase tracking-widest">Octubre 2025</span>
            <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-slate-700"><ChevronRight size={20} /></Button>
          </div>
          <Tabs defaultValue="mes" className="h-9">
            <TabsList className="bg-slate-100 h-9 p-1 rounded-md">
              {["Día", "Semana", "Mes", "Tri"].map(tab => (
                <TabsTrigger key={tab} value={tab.toLowerCase()} className="h-7 px-4 text-[10px] sm:text-xs font-black data-[state=active]:bg-white data-[state=active]:text-[#004a99]">{tab}</TabsTrigger>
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
        <div className="grid grid-cols-7 grid-rows-5 divide-x divide-y divide-slate-100 bg-white flex-1">
          {Array.from({ length: 35 }).map((_, i) => {
            const dia = i - 1;
            const esDiaValido = dia > 0 && dia <= 31;
            const info = dataCalendario.find(d => d.dia === dia);

            return (
              <div
                key={i}
                className={`p-3 md:p-4 hover:bg-slate-50 transition-all relative flex flex-col justify-between group ${info?.hoy ? 'bg-sky-50/50 ring-1 ring-inset ring-sky-100' : 'bg-white'}`}
              >
                <div className="flex justify-between items-start w-full leading-none">
                  <span className={`text-xs font-bold ${info?.hoy ? 'text-sky-600' : 'text-slate-400'}`}>
                    {esDiaValido ? dia : ""}
                  </span>
                  {esDiaValido && (
                    <button className="opacity-0 group-hover:opacity-100 transition-opacity text-slate-400 hover:text-amber-500">
                      <Pencil size={14} />
                    </button>
                  )}
                </div>

                {/* Contenido centrado verticalmente para que no se pegue al fondo */}
                <div className="w-full flex flex-col justify-center mt-2 flex-1">
                  {info && (
                    <div className={`text-[9px] sm:text-[10px] font-black rounded-md text-center py-1 mx-auto w-[90%] max-w-[120px] uppercase tracking-wider shadow-sm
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
        </>
      )}
    </div>
  )
}