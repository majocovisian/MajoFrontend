"use client"
import { Users, Clock, CheckCircle2, Search, Calendar as CalendarIcon, Filter, MoreHorizontal, UserCheck, UserMinus, ArrowUpRight, Edit2 } from "lucide-react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { getAvatarUrl } from "@/lib/media"
import { Separator } from "@/components/ui/separator";

export default function ReporteDiarioPage() {

  // DATA DE EJEMPLO (Backend Ready)
  const registrosAsistencia = [
    { id: "29481", nombre: "Ana Martínez", foto: null, estado: "Puntual", entrada: "08:00 AM", break: "10:15 / 10:30", almuerzo: "13:00 / 14:00", tiempoBaño: "00:15:00", salida: "05:00 PM" },
    { id: "30122", nombre: "Roberto Pérez", foto: null, estado: "Tardanza", entrada: "08:14 AM", break: "10:45 / 11:00", almuerzo: "13:30 / 14:30", tiempoBaño: "00:10:00", salida: "--:--" },
    { id: "28554", nombre: "Lucia Castro", foto: null, estado: "Ausente", entrada: "--:--", break: "--:-- / --:--", almuerzo: "--:-- / --:--", tiempoBaño: "--:--:--", salida: "--:--" },
    { id: "31099", nombre: "Jorge García", foto: null, estado: "Puntual", entrada: "07:55 AM", break: "10:00 / 10:15", almuerzo: "14:00 / 15:00", tiempoBaño: "00:08:00", salida: "05:00 PM" },
    { id: "29881", nombre: "Sofia Vega", foto: null, estado: "Tardanza", entrada: "08:06 AM", break: "10:20 / 10:35", almuerzo: "13:15 / 14:15", tiempoBaño: "00:12:00", salida: "--:--" },
  ];

  return (
    <div className="w-full h-full overflow-y-auto no-scrollbar bg-transparent">

      <div className="w-full space-y-6 flex flex-col h-full md:p-10 p-5">

        <header className="mx-2 flex flex-wrap shrink-0 items-center justify-between gap-4 rounded-md border border-slate-200 bg-white px-5 py-4 text-left shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex min-w-0 items-center gap-4 text-left">
            <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-md bg-[#004a99] text-white shadow-sm md:flex">
              <UserCheck size={22} />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-black uppercase tracking-[0.22em] text-[#0061bd] dark:text-blue-300">
                Control operativo
              </p>
              <h1 className="mt-1 truncate text-2xl font-black uppercase leading-none text-[#004a99] md:text-3xl dark:text-white">
                Reporte Diario
              </h1>
              <p className="mt-1 text-sm font-medium text-slate-500 dark:text-slate-300">
                Bienvenido Keneth David
              </p>
            </div>
          </div>
        </header>

        <div className="flex gap-2">
          <Button className="bg-primary hover:bg-primary/90 text-white font-black text-[10px] px-8 h-9 rounded-xl shadow-2xl uppercase border border-white/10">
            BUSCAR
          </Button>
          <Button variant="outline" className="bg-white/90 backdrop-blur-sm text-slate-400 font-black text-[10px] px-8 h-9 rounded-xl border-none shadow-lg uppercase">
            LIMPIAR
          </Button>
        </div>

        <Card className="bg-white/20 backdrop-blur-md rounded-md p-4 mx-2 shrink-0">
          <div className="flex items-center gap-6">
            <div className="w-[180px] flex flex-col gap-2 text-left">
              <label className="text-xs font-medium text-black uppercase ml-1">Fecha de reporte</label>
              <div className="flex items-center gap-3 bg-muted/30 border border-input px-4 h-9 rounded-xl text-xs font-bold text-muted-foreground">
                <CalendarIcon size={16} className="text-muted-foreground/50" /> 10/25/2023
              </div>
            </div>
            <div className="flex-1 flex flex-col gap-2 text-left">
              <label className="text-xs font-medium text-black uppercase ml-1">Búsqueda rápida</label>
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground/30" size={18} />
                <Input className="pl-12 h-9 bg-muted/30 rounded-md text-xs font-medium placeholder:text-muted-foreground/20 shadow-inner" placeholder="Ej: Ana Martinez..." />
              </div>
            </div>
          </div>
        </Card>

        <div className="grid grid-cols-5 gap-4 mx-2 shrink-0">
          {[
            { t: "EMPLEADOS", v: "70", i: <Users size={16} />, tc: "text-muted-foreground" },
            { t: "ASISTIERON", v: "59", trend: "+ 94.6%", i: <UserCheck size={16} />, tc: "text-green-500" },
            { t: "PUNTUALES", v: "45", i: <CheckCircle2 size={16} />, tc: "text-primary" },
            { t: "TARDANZAS", v: "14", trend: "+3 vs ayer", i: <Clock size={16} />, tc: "text-amber-500" },
            { t: "AUSENTES", v: "5", i: <UserMinus size={16} />, tc: "text-destructive" },
          ].map((s, idx) => (
            <Card key={idx} className="bg-white/20 backdrop-blur-lg rounded-md p-5 h-auto flex flex-col justify-center transition-all hover:scale-[1.02]">
              <div className="flex justify-between items-center ">
                <span className="text-msmfont-bold text-black uppercase leading-none">{s.t}</span>
                <div className={`${s.tc} opacity-50`}>{s.i}</div>
              </div>
              <Separator/>
              <div className="flex items-baseline gap-2 leading-none">
                <span className="text-4xl font-medium text-foreground ">{s.v}</span>
                {s.trend && <span className={`text-sm font-ligth ${s.tc}`}>{s.trend}</span>}
              </div>
            </Card>
          ))}
        </div>

        <Card className="bg-card shadow-2xl rounded-md border border-border overflow-hidden mx-2 shrink-0">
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
                      {getAvatarUrl(r.foto) && (
                        <AvatarImage src={getAvatarUrl(r.foto)!} alt={r.nombre} />
                      )}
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
    </div>
  )
}
