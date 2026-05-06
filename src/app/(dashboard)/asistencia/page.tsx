"use client"
import * as React from "react"
import { useState, useEffect } from "react"
import { Users, Clock, CheckCircle2, Search, Calendar as CalendarIcon, Filter, MoreHorizontal, UserCheck, UserMinus, ArrowUpRight, Edit2 } from "lucide-react"
import { Card } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"

export default function ReporteDiarioPage() {
  const [currentTime, setCurrentTime] = useState(new Date())

  useEffect(() => {
    const clock = setInterval(() => setCurrentTime(new Date()), 1000)
    return () => clearInterval(clock)
  }, [])

  const formattedTime = currentTime.toLocaleTimeString("es-PE", { hour: "2-digit", minute: "2-digit", hour12: true })
  const formattedDate = currentTime.toLocaleDateString("es-PE", { weekday: "long", day: "numeric", month: "long", year: "numeric" })
  // DATA DE EJEMPLO (Backend Ready)
  const registrosAsistencia = [
    { id: "29481", nombre: "Ana Martínez", estado: "Puntual", entrada: "08:00 AM", break: "10:15 / 10:30", almuerzo: "13:00 / 14:00", tiempoBaño: "00:15:00", salida: "05:00 PM" },
    { id: "30122", nombre: "Roberto Pérez", estado: "Tardanza", entrada: "08:14 AM", break: "10:45 / 11:00", almuerzo: "13:30 / 14:30", tiempoBaño: "00:10:00", salida: "--:--" },
    { id: "28554", nombre: "Lucia Castro", estado: "Ausente", entrada: "--:--", break: "--:-- / --:--", almuerzo: "--:-- / --:--", tiempoBaño: "--:--:--", salida: "--:--" },
    { id: "31099", nombre: "Jorge García", estado: "Puntual", entrada: "07:55 AM", break: "10:00 / 10:15", almuerzo: "14:00 / 15:00", tiempoBaño: "00:08:00", salida: "05:00 PM" },
    { id: "29881", nombre: "Sofia Vega", estado: "Tardanza", entrada: "08:06 AM", break: "10:20 / 10:35", almuerzo: "13:15 / 14:15", tiempoBaño: "00:12:00", salida: "--:--" },
  ];

  return (
    <div className="w-full min-h-full p-5 md:p-8 space-y-6 font-inter">
      
      {/* ── HEADER ── */}
      <header className="flex flex-wrap justify-between items-start gap-4">
        <div className="space-y-1">
          <h1 className="text-3xl font-black tracking-tighter uppercase text-[#004a99] leading-none">
            Reporte Diario
          </h1>
          <p className="text-sm text-slate-500 font-medium">
            Registro de asistencia del equipo — <span className="font-black text-[#0061bd]">Keneth David</span>
          </p>
        </div>
        <div className="text-right">
          <p className="text-3xl font-black text-[#004a99] leading-none tabular-nums">{formattedTime}</p>
          <p className="text-[11px] font-bold text-black mt-1 capitalize">{formattedDate}</p>
        </div>
      </header>

      <Separator className="bg-slate-200" />

        <Card className="border-none shadow-md rounded-md p-4 overflow-hidden">
          <div className="flex items-end gap-6">
            <div className="w-[200px] space-y-1.5 text-left">
              <label className="text-[10px] font-black text-slate-500 uppercase ml-1">Fecha de reporte</label>
              <div className="flex items-center gap-3 bg-slate-50 border border-slate-200 px-4 h-9 rounded-md text-xs font-bold text-slate-500">
                <CalendarIcon size={16} className="text-slate-400" /> 10/25/2023
              </div>
            </div>
            <div className="flex-1 space-y-1.5 text-left">
              <label className="text-[10px] font-black text-slate-500 uppercase ml-1">Búsqueda rápida</label>
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <Input className="pl-12 h-9 bg-slate-50 border-slate-200 rounded-md text-xs font-medium placeholder:text-slate-400 shadow-sm" placeholder="Ej: Ana Martinez..." />
              </div>
            </div>
            <div className="flex gap-2">
              <Button className="bg-[#004a99] hover:bg-[#0061bd] text-white font-black text-[10px] px-6 h-9 rounded-md shadow-sm uppercase">
                 BUSCAR
              </Button>
              <Button variant="outline" className="text-slate-500 font-black text-[10px] px-6 h-9 rounded-md border-slate-200 hover:bg-slate-100 shadow-sm uppercase">
                 LIMPIAR
              </Button>
            </div>
          </div>
        </Card>

        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          {[
            { t: "EMPLEADOS", v: "70", i: <Users size={16} />, tc: "text-muted-foreground" },
            { t: "ASISTIERON", v: "59", trend: "+ 94.6%", i: <UserCheck size={16} />, tc: "text-green-500" },
            { t: "PUNTUALES", v: "45", i: <CheckCircle2 size={16} />, tc: "text-primary" },
            { t: "TARDANZAS", v: "14", trend: "+3 vs ayer", i: <Clock size={16} />, tc: "text-amber-500" },
            { t: "AUSENTES", v: "5", i: <UserMinus size={16} />, tc: "text-destructive" },
          ].map((s, idx) => (
            <Card key={idx} className="border-none shadow-md rounded-md px-5 py-4 h-24 flex flex-col justify-center transition-all hover:-translate-y-0.5 hover:shadow-lg">
              <div className="flex justify-between items-center mb-1">
                <span className="text-[9px] font-black text-muted-foreground uppercase tracking-widest leading-none">{s.t}</span>
                <div className={`${s.tc} opacity-50`}>{s.i}</div>
              </div>
              <div className="flex items-baseline gap-2 leading-none">
                <span className="text-4xl font-black text-foreground tracking-tighter">{s.v}</span>
                {s.trend && <span className={`text-[9px] font-black ${s.tc} uppercase`}>{s.trend}</span>}
              </div>
            </Card>
          ))}
        </div>

        <Card className="shadow-md rounded-md border border-slate-200 overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead className="bg-card border-b border-border/50 sticky top-0 z-10">
              <tr className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">
                <th className="px-8 py-5">EMPLEADO</th>
                <th className="px-4 py-5 text-center">ESTADO</th>
                <th className="px-4 py-5 text-center uppercase">Entrada</th>
                <th className="px-4 py-5 text-center uppercase">Break</th>
                <th className="px-4 py-5 text-center uppercase">Almuerzo</th>
                <th className="px-4 py-4 text-center uppercase">Baño</th>
                <th className="px-4 py-5 text-center uppercase">Salida</th>
                <th className="px-8 py-5 text-right uppercase">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/30">
              {registrosAsistencia.map((r, i) => (
                <tr key={i} className="group hover:bg-muted/30 transition-all">
                  <td className="px-8 py-3.5 flex items-center gap-4">
                    <Avatar className="h-9 w-9 shadow-sm border border-border/50">
                      <AvatarFallback className="text-[11px] font-black bg-muted text-muted-foreground">{r.nombre[0]}</AvatarFallback>
                    </Avatar>
                    <div className="leading-tight text-left">
                      <p className="text-xs font-black text-foreground">{r.nombre}</p>
                      <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-tighter">ID: {r.id}</p>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-center">
                    <Badge className={`rounded-full px-4 py-1 text-[9px] font-black border-none uppercase shadow-sm
                      ${r.estado === 'Puntual' ? 'bg-green-100/50 text-green-700' : ''}
                      ${r.estado === 'Tardanza' ? 'bg-amber-100/50 text-amber-700' : ''}
                      ${r.estado === 'Ausente' ? 'bg-destructive/10 text-destructive' : ''}`}>
                      ● {r.estado}
                    </Badge>
                  </td>
                  <td className={`px-4 py-3.5 text-center text-xs font-black tabular-nums ${r.estado === 'Tardanza' ? 'text-destructive' : 'text-foreground'}`}>{r.entrada}</td>
                  <td className="px-4 py-3.5 text-xs font-bold text-muted-foreground/60 text-center tabular-nums">{r.break}</td>
                  <td className="px-4 py-3.5 text-xs font-bold text-muted-foreground/60 text-center tabular-nums">{r.almuerzo}</td>
                  <td className="px-4 py-3.5 text-xs font-bold text-muted-foreground/60 text-center tabular-nums">{r.tiempoBaño}</td>
                  <td className="px-4 py-3.5 text-xs font-black text-foreground uppercase text-center tabular-nums">{r.salida}</td>
                  <td className="px-8 py-3.5 text-right">
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground/30 hover:text-primary rounded-full hover:bg-primary/5 transition-colors">
                      <MoreHorizontal size={18} />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
    </div>
  )
}