"use client"
import * as React from "react"
import {
  Users, Search, Calendar as CalendarIcon,
  Filter, UserCheck, CheckCircle2, Clock, UserX,
  FileEdit, ChevronLeft, ChevronRight, Download, RefreshCw, Eye, ClipboardCheck, Timer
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"

export function AdminReporte() {
  // Datos originales conservados (reutilizados)
  const empleadosOriginales = [
    { id: "29481", nombre: "Ana Martinez", cargo: "Analista de Operaciones", area: "Operaciones", supervisor: "Carlos Mendoza", estado: "Puntual", entrada: "08:00 AM", break: "10:15 / 10:30", almuerzo: "13:00 / 14:00", tiempoVag: "00:15:00", salida: "05:00 PM" },
    { id: "30122", nombre: "Roberto Pérez", cargo: "Desarrollador Senior", area: "Tecnología", supervisor: "Ana Ramirez", estado: "Tardanza", entrada: "08:14 AM", break: "10:45 / 11:00", almuerzo: "13:30 / 14:30", tiempoVag: "00:10:00", salida: "--:--", delay: true },
    { id: "28554", nombre: "Lucía Castro", cargo: "Soporte Técnico", area: "Operaciones", supervisor: "Carlos Mendoza", estado: "Ausente", entrada: "--:--", break: "--:-- / --:--", almuerzo: "--:-- / --:--", tiempoVag: "--:--:--", salida: "--:--" },
  ];

  // Estado para controlar qué empleado se muestra en el modal
  const [empleadoSeleccionado, setEmpleadoSeleccionado] = React.useState<any>(null);

  return (
    <div className="max-w-[1400px] mx-auto p-6 space-y-6 animate-in fade-in duration-500">

      {/* HEADER PREMIUM (Se mantiene igual) */}
      <div className="flex justify-between items-center border-b pb-4 border-white/20">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-white/10 backdrop-blur-md rounded-lg text-white border border-white/20 shadow-md">
            <Users size={20} />
          </div>
          <div>
            <h2 className="text-3xl font-black text-[#40a9ff] uppercase tracking-tighter drop-shadow-md leading-none">
              Reporte Diario <span className="text-xs font-bold text-white/50">(ADMIN)</span>
            </h2>
            <p className="text-[11px] font-bold text-slate-700 italic opacity-80 mt-1">
              Bienvenido, Administrador — Gestiona las estadísticas y registros de empleados
            </p>
          </div>
        </div>
        <div className="text-right">
          <h3 className="text-3xl font-black text-[#40a9ff] drop-shadow-md leading-none">9:00 AM</h3>
          <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-1">20 de febrero del 2026</p>
        </div>
      </div>

      {/* 1. FILTROS AVANZADOS (Imagen 1) - Glassmorphism */}
      <div className="relative overflow-hidden rounded-2xl border border-white/40 bg-white/20 p-5 backdrop-blur-xl shadow-xl space-y-4">
        <div className="flex items-end gap-3 relative z-10">

          {/* Fecha */}
          <div className="space-y-1.5 flex-none">
            <label className="text-[10px] font-black text-slate-600 uppercase ml-1 tracking-wider">Fecha</label>
            <div className="relative">
              <CalendarIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
              <Input type="text" placeholder="mm/dd/yyyy" className="h-10 pl-9 w-[170px] bg-white border-slate-200 rounded-lg font-medium text-slate-700 text-xs" />
            </div>
          </div>

          {/* Área / Campaña */}
          <div className="space-y-1.5 flex-none">
            <label className="text-[10px] font-black text-slate-600 uppercase ml-1 tracking-wider">Área / Campaña</label>
            <Select>
              <SelectTrigger className="w-[180px] h-10 bg-white border-slate-200 rounded-lg text-xs font-medium text-slate-700">
                <SelectValue placeholder="Todas las áreas" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todas">Todas las áreas</SelectItem>
                <SelectItem value="ops">Operaciones</SelectItem>
                <SelectItem value="tech">Tecnología</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Cargo */}
          <div className="space-y-1.5 flex-none">
            <label className="text-[10px] font-black text-slate-600 uppercase ml-1 tracking-wider">Cargo</label>
            <Select>
              <SelectTrigger className="w-[180px] h-10 bg-white border-slate-200 rounded-lg text-xs font-medium text-slate-700">
                <SelectValue placeholder="Todos los cargos" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Todos los cargos</SelectItem>
                <SelectItem value="analista">Analista</SelectItem>
                <SelectItem value="dev">Desarrollador</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Buscador de Empleado */}
          <div className="flex-1 space-y-1.5">
            <label className="text-[10px] font-black text-slate-600 uppercase ml-1 tracking-wider">Empleado</label>
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <Input placeholder="Buscar por nombre..." className="h-10 pl-11 bg-white border-slate-200 rounded-lg font-medium text-slate-600 text-xs" />
            </div>
          </div>

          {/* Botones */}
          <div className="flex gap-2">
            <Button className="h-10 px-6 bg-[#0070D2] hover:bg-[#005FB8] text-white font-bold rounded-lg gap-2 shadow-lg transition-all text-xs active:scale-95">
              <Filter size={16} /> Buscar
            </Button>
            <Button variant="outline" size="icon" className="h-10 w-10 border-slate-200 text-slate-500 rounded-lg bg-white">
              <RefreshCw size={18} />
            </Button>
          </div>
        </div>

        {/* Segunda Fila de Filtros */}
        <div className="flex items-end gap-3 relative z-10 pt-2 border-t border-white/10">
          {/* Supervisor */}
          <div className="space-y-1.5 flex-none">
            <label className="text-[10px] font-black text-slate-600 uppercase ml-1 tracking-wider">Supervisor</label>
            <Select>
              <SelectTrigger className="w-[200px] h-10 bg-white border-slate-200 rounded-lg text-xs font-medium text-slate-700">
                <SelectValue placeholder="Todos los supervisores" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Todos los supervisores</SelectItem>
                <SelectItem value="carlos">Carlos Mendoza</SelectItem>
                <SelectItem value="ana">Ana Ramirez</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex-1" />

          {/* Botón Exportar */}
          <Button variant="outline" className="h-10 px-5 border-slate-200 text-[#0061BD] font-bold rounded-lg gap-2 bg-white text-xs">
            <Download size={16} /> Exportar Reporte
          </Button>
        </div>
      </div>

      {/* 2. KPIS ACTUALIZADOS (Imagen 2) */}
      <div className="grid grid-cols-5 gap-4">
        <KPICard title="Total Registrados" value="150" desc="Datos actualizados" icon={Users} color="blue" />
        <KPICard title="Presentes hoy" value="142" desc="↗ 94.7% de asistencia" icon={UserCheck} color="emerald" trend="positive" />
        <KPICard title="Ausentes" value="8" desc="Pendientes de justificación" icon={UserX} color="red" />
        <KPICard title="Tardanzas" value="12" desc="⚠ Sin cambios vs ayer" icon={Clock} color="amber" trend="negative" />
        <KPICard title="Promedio horas" value="8.5h" desc="Horas trabajadas hoy" icon={Timer} color="blue" />
      </div>

      {/* 3. TABLA DE REGISTROS (Clon fiel de la Imagen 3) */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <Table>
          <TableHeader className="bg-slate-50/50">
            <TableRow className="hover:bg-transparent border-b border-slate-100">
              <TableHead className="text-[10px] font-black text-slate-400 uppercase py-5 pl-6 tracking-widest text-center">Nº</TableHead>
              <TableHead className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-5">Empleado</TableHead>
              <TableHead className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-5">Cargo</TableHead>
              <TableHead className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-5">Área / Campaña</TableHead>
              <TableHead className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-5">Supervisor</TableHead>
              <TableHead className="text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Ingreso</TableHead>
              <TableHead className="text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Salida</TableHead>
              <TableHead className="text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Estado</TableHead>
              <TableHead className="text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Horas</TableHead>
              <TableHead className="text-[10px] font-black text-slate-400 uppercase tracking-widest text-right pr-6">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {empleadosOriginales.map((emp, index) => (
              <TableRow key={emp.id} className="border-b border-slate-50 hover:bg-slate-50/40 transition-colors">
                <TableCell className="text-center text-[11px] font-medium text-slate-400 pl-6 py-4">
                  {(index + 1).toString().padStart(2, '0')}
                </TableCell>

                {/* Reutilizando tu Avatar y Nombre */}
                <TableCell className="pl-5 py-4">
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

                {/* Nuevas columnas Administrativas */}
                <TableCell className="pl-5 py-4 text-[11px] font-medium text-slate-700 leading-tight">
                  <span className="font-bold text-[#0061BD]">{emp.cargo}</span><br />
                  <span className="text-slate-400">Analista</span>
                </TableCell>
                <TableCell className="pl-5 py-4 text-[11px] font-medium text-slate-600">{emp.area}</TableCell>
                <TableCell className="pl-5 py-4 text-[11px] font-medium text-slate-600">{emp.supervisor}</TableCell>
                <TableCell className={`text-center text-[11px] font-bold ${emp.delay ? 'text-amber-600' : 'text-slate-800'}`}>{emp.entrada}</TableCell>
                <TableCell className="text-center text-[11px] font-bold text-slate-800">{emp.salida}</TableCell>
                <TableCell className="text-center">
                  <Badge className={`rounded-full px-3 py-0.5 text-[9px] font-bold border shadow-none ${emp.estado === 'Puntual' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' :
                      emp.estado === 'Tardanza' ? 'bg-amber-50 text-amber-600 border-amber-100' : 'bg-red-50 text-red-600 border-red-100'
                    }`}>● {emp.estado}</Badge>
                </TableCell>
                <TableCell className="text-center text-[11px] font-bold text-slate-600">8.0</TableCell>

                {/* ACCIONES ACTUALIZADAS (Imagen 3) */}
                <TableCell className="text-right pr-6">
                  <div className="flex items-center justify-end gap-1.5">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-slate-400 hover:bg-blue-50 hover:text-blue-600 rounded-lg"
                      onClick={() => setEmpleadoSeleccionado(emp)} // DISPARADOR DEL MODAL DETALLE
                    >
                      <Eye size={16} />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:bg-amber-50 hover:text-amber-600 rounded-lg">
                      <FileEdit size={16} />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:bg-red-50 hover:text-red-600 rounded-lg">
                      <ClipboardCheck size={16} />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        {/* PAGINACIÓN (Se mantiene) */}
        <div className="flex items-center justify-between px-6 py-4 bg-slate-50/20">
          <span className="text-[11px] font-medium text-slate-400">Mostrando 1-3 de 150 empleados</span>
          <div className="flex gap-1">
            <Button variant="outline" size="icon" className="h-8 w-8 rounded-lg border-slate-200 text-slate-400"><ChevronLeft size={16} /></Button>
            <Button className="h-8 w-8 rounded-lg bg-[#0061BD] text-white text-[11px] font-bold">1</Button>
            <Button variant="ghost" className="h-8 w-8 rounded-lg text-slate-500 text-[11px] font-bold">2</Button>
            <Button variant="ghost" className="h-8 w-8 rounded-lg text-slate-500 text-[11px] font-bold">3</Button>
            <Button variant="outline" size="icon" className="h-8 w-8 rounded-lg border-slate-200 text-slate-400"><ChevronRight size={16} /></Button>
          </div>
        </div>
      </div>

      {/* 4. MODAL DETALLE DEL REPORTE (Imagen 4) */}
      <DetalleReporteModal
        empleado={empleadoSeleccionado}
        onClose={() => setEmpleadoSeleccionado(null)}
      />

    </div>
  )
}

// --- COMPONENTE DEL MODAL (Fiel a la Imagen 4) ---
function DetalleReporteModal({ empleado, onClose }: { empleado: any; onClose: () => void }) {
  if (!empleado) return null;

  return (
    <Dialog open={!!empleado} onOpenChange={onClose}>
      {/* AJUSTE CLAVE: 
        - max-w-[500px]: Para que no se estire a los lados.
        - p-0 y h-fit: Para que la altura se ajuste al contenido sin aire extra.
      */}
      <DialogContent className="max-w-[500px] w-[95%] p-0 rounded-2xl border-none shadow-2xl bg-white overflow-hidden animate-in fade-in zoom-in-95 duration-200">

        {/* Header más bajo */}
        <DialogHeader className="px-6 py-4 border-b border-slate-50 flex flex-row items-center justify-between bg-white shrink-0">
          <DialogTitle className="text-[16px] font-bold text-[#1e293b]">
            Detalle del Reporte
          </DialogTitle>
        </DialogHeader>

        {/* Cuerpo con paddings reducidos para que no crezca verticalmente */}
        <div className="px-6 py-5 space-y-5">

          {/* Perfil más compacto */}
          <div className="flex items-center gap-4">
            <div className="h-20 w-20 rounded-xl border border-slate-100 shadow-sm overflow-hidden flex-shrink-0 bg-slate-50 flex items-center justify-center">
              <span className="text-2xl font-bold text-slate-300">
                {empleado.nombre.split(' ').map((n: string) => n[0]).join('')}
              </span>
            </div>
            <div className="flex flex-col">
              <h2 className="text-xl font-bold text-[#1e293b] leading-tight">
                {empleado.nombre}
              </h2>
              <p className="text-[13px] font-medium text-[#3b82f6]">{empleado.cargo}</p>
              <Badge className="w-fit mt-1.5 bg-[#eefdf4] text-[#15803d] border-none px-2 py-0.5 text-[10px] font-bold rounded shadow-none">
                ✓ Presente
              </Badge>
            </div>
          </div>

          {/* Cuadro de Tiempos: Ahora más estrecho y elegante */}
          <div className="grid grid-cols-2 gap-y-4 gap-x-8 bg-[#f8fafc] p-5 rounded-xl border border-slate-50">
            <TimeInfoItem icon={CalendarIcon} label="Fecha del Reporte" value="24 de Octubre, 2023" />
            <TimeInfoItem icon={Timer} label="Tiempo Total" value="9h 00m" color="blue" />
            <div className="col-span-2 h-[1px] bg-slate-200/40" />
            <TimeInfoItem icon={UserCheck} label="Entrada" value={empleado.entrada} color="emerald" />
            <TimeInfoItem icon={Clock} label="Salida" value="05:00 PM" color="red" />
          </div>

          {/* Observaciones: Menos altura inicial */}
          <div className="space-y-2">
            <label className="text-[13px] font-bold text-[#475569]">
              Observaciones del Supervisor
            </label>
            <Textarea
              placeholder="Comentarios adicionales..."
              className="min-h-[80px] rounded-lg border-slate-200 p-3 text-[13px] text-slate-600 bg-white focus-visible:ring-[#3b82f6] resize-none shadow-none"
            />
          </div>
        </div>

        {/* Footer con aire a los costados (px-8) */}
        <DialogFooter className="px-8 py-8 bg-slate-50/50 flex flex-row items-center justify-end gap-3 border-t border-slate-50 shrink-0">
          <Button
            variant="outline"
            className="h-9 px-5 border-slate-200 text-slate-600 font-medium rounded-lg bg-white text-[13px] hover:bg-slate-50 transition-all"
          >
            Imprimir
          </Button>
          <Button
            onClick={onClose}
            className="h-9 px-10 bg-[#1d76d2] hover:bg-[#1565c0] text-white font-medium rounded-lg text-[13px] shadow-sm active:scale-95 transition-all"
          >
            Cerrar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// Subcomponente de info (labels sin mayúsculas agresivas)
function TimeInfoItem({ icon: Icon, label, value, color }: any) {
  const iconColors: any = {
    blue: "text-blue-500",
    emerald: "text-emerald-500",
    red: "text-red-500",
    default: "text-slate-400"
  }

  return (
    <div className="flex items-center gap-2.5">
      <Icon size={16} className={iconColors[color] || iconColors.default} />
      <div className="flex flex-col">
        <span className="text-[10px] font-medium text-slate-400 leading-none mb-1">{label}</span>
        <span className="text-[13px] font-bold text-[#1e293b] leading-none">{value}</span>
      </div>
    </div>
  );
}

function KPICard({ title, value, desc, icon: Icon, color, trend }: any) {
  const colors: any = {
    slate: "text-slate-800 bg-slate-50",
    blue: "text-[#0061BD] bg-blue-100/50",
    emerald: "text-emerald-600 bg-emerald-100/50",
    red: "text-red-600 bg-red-100/50",
    amber: "text-amber-600 bg-amber-100/50",
  }
  return (
    <Card className="p-5 border-none shadow-md rounded-2xl bg-white flex flex-col justify-between h-36">
      <div className="flex justify-between items-start">
        <div className="space-y-1">
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-tighter">{title}</span>
          <h2 className={`text-4xl font-black leading-none ${colors[color].split(' ')[0]}`}>{value}</h2>
        </div>
        <div className={`p-2 rounded-xl ${colors[color].split(' ')[1]}`}><Icon size={22} className={colors[color].split(' ')[0]} /></div>
      </div>
      <p className={`text-[10px] font-bold leading-tight ${trend === 'positive' ? 'text-emerald-500' : trend === 'negative' ? 'text-red-500' : 'text-slate-400'}`}>{desc}</p>
    </Card>
  )
}