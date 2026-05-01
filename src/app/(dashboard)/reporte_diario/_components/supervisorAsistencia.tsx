"use client"
import * as React from "react"
import { 
  Users, Search, Calendar as CalendarIcon, 
  Filter, UserCheck, CheckCircle2, Clock, UserX,
  FileEdit, ChevronLeft, ChevronRight 
} from "lucide-react"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"

export function SupervisorReporte() {
  // Datos basados fielmente en tu imagen de referencia
  const empleados = [
    { id: "29481", nombre: "Ana Martinez", estado: "Puntual", entrada: "08:00 AM", break: "10:15 / 10:30", almuerzo: "13:00 / 14:00", tiempoVag: "00:15:00", salida: "05:00 PM" },
    { id: "30122", nombre: "Roberto Pérez", estado: "Tardanza", entrada: "08:14 AM", break: "10:45 / 11:00", almuerzo: "13:30 / 14:30", tiempoVag: "00:10:00", salida: "--:--", delay: true },
    { id: "28554", nombre: "Lucía Castro", estado: "Ausente", entrada: "--:--", break: "--:-- / --:--", almuerzo: "--:-- / --:--", tiempoVag: "--:--:--", salida: "--:--" },
    { id: "31099", nombre: "Jorge García", estado: "Puntual", entrada: "07:55 AM", break: "10:00 / 10:15", almuerzo: "14:00 / 15:00", tiempoVag: "00:08:00", salida: "05:00 PM" },
    { id: "29881", nombre: "Sofía Vega", estado: "Tardanza", entrada: "08:06 AM", break: "10:20 / 10:35", almuerzo: "13:15 / 14:15", tiempoVag: "00:12:00", salida: "--:--", delay: true },
  ];

  return (
    <div className="max-w-[1400px] mx-auto p-6 space-y-6 animate-in fade-in duration-500">
      
      {/* 1. ENCABEZADO PREMIUM */}
      <div className="flex justify-between items-center border-b pb-4 border-white/20">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-white/10 backdrop-blur-md rounded-lg text-white border border-white/20 shadow-md">
            <Users size={20} />
          </div>
          <div>
            <h2 className="text-3xl font-black text-[#40a9ff] uppercase tracking-tighter drop-shadow-md leading-none">
              Reporte Diario
            </h2>
            <p className="text-[11px] font-bold text-slate-700 italic opacity-80 mt-1">
              Bienvenido, Keneth David — Gestiona las estadísticas de empleados
            </p>
          </div>
        </div>
        <div className="text-right">
          <h3 className="text-3xl font-black text-[#40a9ff] drop-shadow-md leading-none">9:00 AM</h3>
          <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-1">
            20 de febrero del 2026
          </p>
        </div>
      </div>

      {/* 2. FILTROS (Arriba de los Cards) */}
      <div className="relative overflow-hidden rounded-2xl border border-white/40 bg-white/20 p-5 backdrop-blur-xl shadow-xl">
        <div className="flex items-end gap-4 relative z-10">
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-600 uppercase ml-1 tracking-wider">Fecha de Reporte</label>
            <div className="relative">
              <CalendarIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
              <Input readOnly value="10/25/2023" className="h-12 pl-10 w-[190px] bg-white border-none rounded-xl font-bold text-slate-700 shadow-inner" />
            </div>
          </div>
          <div className="flex-1 space-y-2">
            <label className="text-[10px] font-black text-slate-600 uppercase ml-1 tracking-wider">Buscar Empleado o Estado</label>
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
              <Input placeholder="Ej: Juan Pérez o Tardanza" className="h-12 pl-12 bg-white border-none rounded-xl font-medium text-slate-600 shadow-inner" />
            </div>
          </div>
          <Button className="h-12 px-10 bg-[#0070D2] hover:bg-[#005FB8] text-white font-bold rounded-xl gap-2 shadow-lg transition-all active:scale-95">
            <Filter size={18} /> Aplicar Filtros
          </Button>
        </div>
      </div>

      {/* 3. MÉTRICAS (KPIs) */}
      <div className="grid grid-cols-5 gap-4">
        <KPICard title="Total Empleados" value="70" desc="Capacidad total asignada" icon={Users} color="slate" />
        <KPICard title="Asistieron" value="59" desc="↗ 94.6% de asistencia" icon={UserCheck} color="blue" trend="positive" />
        <KPICard title="Puntuales" value="45" desc="Dentro del margen de tolerancia" icon={CheckCircle2} color="emerald" />
        <KPICard title="Tardanzas" value="14" desc="⚠ +3 más que ayer" icon={Clock} color="amber" trend="negative" />
        <KPICard title="Ausentes" value="5" desc="Pendientes de justificación" icon={UserX} color="red" />
      </div>

      {/* 4. TABLA DE REGISTROS (Clon de la imagen) */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <Table>
          <TableHeader className="bg-slate-50/50">
            <TableRow className="hover:bg-transparent border-b border-slate-100">
              <TableHead className="text-[10px] font-black text-slate-400 uppercase py-5 pl-6 tracking-widest">Empleado</TableHead>
              <TableHead className="text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Estado</TableHead>
              <TableHead className="text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Entrada</TableHead>
              <TableHead className="text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Break (E/S)</TableHead>
              <TableHead className="text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Almuerzo (E/S)</TableHead>
              <TableHead className="text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Tiempo Vag.</TableHead>
              <TableHead className="text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Salida</TableHead>
              <TableHead className="text-[10px] font-black text-slate-400 uppercase tracking-widest text-right pr-6">Acción</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {empleados.map((emp) => (
              <TableRow key={emp.id} className="border-b border-slate-50 hover:bg-slate-50/40 transition-colors">
                <TableCell className="py-4 pl-6">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-9 w-9 border border-slate-100 shadow-sm">
                      <AvatarFallback className="bg-slate-100 text-slate-500 text-[10px] font-bold">
                        {emp.nombre.split(' ').map(n => n[0]).join('')}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex flex-col">
                      <span className="text-[12px] font-bold text-slate-800 leading-none">{emp.nombre}</span>
                      <span className="text-[9px] font-bold text-slate-400 mt-1 uppercase tracking-tighter">ID: {emp.id}</span>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="text-center">
                  <Badge className={`rounded-full px-3 py-0.5 text-[9px] font-bold border shadow-none ${
                    emp.estado === 'Puntual' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 
                    emp.estado === 'Tardanza' ? 'bg-amber-50 text-amber-600 border-amber-100' : 
                    'bg-red-50 text-red-600 border-red-100'
                  }`}>● {emp.estado}</Badge>
                </TableCell>
                <TableCell className={`text-center text-[11px] font-bold ${emp.delay ? 'text-red-500' : 'text-slate-800'}`}>
                  {emp.entrada}
                </TableCell>
                <TableCell className="text-center text-[10px] font-medium text-slate-500">
                  {emp.break}
                </TableCell>
                <TableCell className="text-center text-[10px] font-medium text-slate-500">
                  {emp.almuerzo}
                </TableCell>
                <TableCell className="text-center text-[11px] font-medium text-slate-500">
                  {emp.tiempoVag}
                </TableCell>
                <TableCell className="text-center text-[11px] font-bold text-slate-800">
                  {emp.salida}
                </TableCell>
                <TableCell className="text-right pr-6">
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-blue-500 hover:bg-blue-50 rounded-lg">
                    <FileEdit size={16} />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        {/* PAGINACIÓN */}
        <div className="flex items-center justify-between px-6 py-4 bg-slate-50/20">
          <span className="text-[11px] font-medium text-slate-400">Mostrando 1-10 de 150 registros</span>
          <div className="flex gap-1">
            <Button variant="outline" size="icon" className="h-8 w-8 rounded-lg border-slate-200 text-slate-400"><ChevronLeft size={16}/></Button>
            <Button className="h-8 w-8 rounded-lg bg-[#0061BD] text-white text-[11px] font-bold">1</Button>
            <Button variant="ghost" className="h-8 w-8 rounded-lg text-slate-500 text-[11px] font-bold">2</Button>
            <Button variant="ghost" className="h-8 w-8 rounded-lg text-slate-500 text-[11px] font-bold">3</Button>
            <Button variant="outline" size="icon" className="h-8 w-8 rounded-lg border-slate-200 text-slate-400"><ChevronRight size={16}/></Button>
          </div>
        </div>
      </div>
    </div>
  )
}

function KPICard({ title, value, desc, icon: Icon, color, trend }: any) {
  const colors: any = {
    slate: "text-slate-800 bg-slate-50 border-slate-100",
    blue: "text-[#0061BD] bg-blue-50",
    emerald: "text-emerald-600 bg-emerald-50",
    amber: "text-amber-600 bg-amber-50",
    red: "text-red-600 bg-red-50",
  }
  return (
    <Card className="p-5 border-none shadow-md rounded-2xl bg-white flex flex-col justify-between h-36">
      <div className="flex justify-between items-start">
        <div className="space-y-1">
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-tighter">{title}</span>
          <h2 className={`text-4xl font-black leading-none ${colors[color].split(' ')[0]}`}>{value}</h2>
        </div>
        <div className={`p-2.5 rounded-xl ${colors[color].split(' ')[1]}`}>
          <Icon size={22} className={colors[color].split(' ')[0]} />
        </div>
      </div>
      <p className={`text-[10px] font-bold leading-tight ${trend === 'positive' ? 'text-emerald-500' : trend === 'negative' ? 'text-red-500' : 'text-slate-400'}`}>
        {desc}
      </p>
    </Card>
  )
}