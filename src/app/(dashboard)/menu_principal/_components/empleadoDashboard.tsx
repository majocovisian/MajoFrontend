"use client"

import { useEffect, useState, useRef } from "react"
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent
} from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { Button } from '@/components/ui/button'
import { AttendanceCalendar } from '@/components/shared/attendanceCalendar'
import {
  Coffee, Utensils, Bath, LogIn, LogOut, Search, Users, CheckCircle,
  FileText, Receipt, ShieldAlert, Check, Calendar as CalendarIcon, Clock, ArrowUpRight
} from "lucide-react"

// Estructura de tipos para el estado de asistencia por empleado
interface EmployeeAttendanceState {
  shiftState: 'NOT_STARTED' | 'WORKING' | 'BREAK' | 'LUNCH' | 'BATH' | 'ENDED';
  entradaStamp: string | null;
  salidaStamp: string | null;
  breakTime: number;
  lunchTime: number;
  bathTime: number;
  history: { type: string; time: string; duration?: string }[];
}

export function EmpleadoDashboard() {
  const [currentTime, setCurrentTime] = useState(new Date())
  const [userRole, setUserRole] = useState<string>("employee")
  const [isSupervisor, setIsSupervisor] = useState<boolean>(false)
  const [selectedEmpId, setSelectedEmpId] = useState<string>("self")
  const [searchQuery, setSearchQuery] = useState<string>("")
  const [showDropdown, setShowDropdown] = useState<boolean>(false)

  // Empleados de prueba que puede gestionar el Supervisor
  const mockEmployees = [
    { id: "self", nombre: "Keneth David (Tú)", area: "Ventas", cargo: "Supervisor" },
    { id: "29481", nombre: "Ana Martínez", area: "Ventas", cargo: "Asesora de Ventas" },
    { id: "30122", nombre: "Roberto Pérez", area: "Marketing", cargo: "Diseñador Gráfico" },
    { id: "28554", nombre: "Lucia Castro", area: "IT", cargo: "Desarrolladora Full-Stack" },
    { id: "31099", nombre: "Jorge García", area: "RH", cargo: "Especialista de Reclutamiento" },
    { id: "29881", nombre: "Sofia Vega", area: "Logística", cargo: "Analista de Operaciones" }
  ]

  // Estado general de asistencia para cada empleado (React Stateful & Backend Ready)
  const [employeeStates, setEmployeeStates] = useState<Record<string, EmployeeAttendanceState>>({
    self: {
      shiftState: 'NOT_STARTED',
      entradaStamp: null,
      salidaStamp: null,
      breakTime: 0,
      lunchTime: 0,
      bathTime: 0,
      history: []
    },
    "29481": {
      shiftState: 'NOT_STARTED',
      entradaStamp: null,
      salidaStamp: null,
      breakTime: 0,
      lunchTime: 0,
      bathTime: 0,
      history: []
    },
    "30122": {
      shiftState: 'WORKING',
      entradaStamp: '08:14 AM',
      salidaStamp: null,
      breakTime: 0,
      lunchTime: 0,
      bathTime: 0,
      history: [{ type: 'ENTRADA', time: '08:14 AM' }]
    },
    "28554": {
      shiftState: 'ENDED',
      entradaStamp: '08:00 AM',
      salidaStamp: '05:00 PM',
      breakTime: 900,
      lunchTime: 3600,
      bathTime: 600,
      history: [
        { type: 'ENTRADA', time: '08:00 AM' },
        { type: 'BREAK', time: '10:15 AM - 10:30 AM', duration: '15m' },
        { type: 'ALMUERZO', time: '01:00 PM - 02:00 PM', duration: '1h' },
        { type: 'BAÑO', time: '03:40 PM - 03:50 PM', duration: '10m' },
        { type: 'SALIDA', time: '05:00 PM' }
      ]
    },
    "31099": {
      shiftState: 'NOT_STARTED',
      entradaStamp: null,
      salidaStamp: null,
      breakTime: 0,
      lunchTime: 0,
      bathTime: 0,
      history: []
    },
    "29881": {
      shiftState: 'BREAK',
      entradaStamp: '08:06 AM',
      salidaStamp: null,
      breakTime: 345, // Break corriendo
      lunchTime: 0,
      bathTime: 0,
      history: [
        { type: 'ENTRADA', time: '08:06 AM' }
      ]
    }
  })

  // Obtener rol de usuario al montar
  useEffect(() => {
    const role = localStorage.getItem("userRole") || "employee"
    setUserRole(role)
    setIsSupervisor(role === 'supervisor' || role === 'admin')
  }, [])

  // Reloj de tiempo real
  useEffect(() => {
    const clock = setInterval(() => setCurrentTime(new Date()), 1000)
    return () => clearInterval(clock)
  }, [])

  // UNICO INTERVALO GLOBAL: Incrementa cronómetros activos en tiempo real sin fugas de memoria
  useEffect(() => {
    const timer = setInterval(() => {
      setEmployeeStates(prev => {
        const updated = { ...prev }
        let changed = false

        Object.keys(updated).forEach(id => {
          const emp = updated[id]
          if (emp.shiftState === 'BREAK') {
            updated[id] = { ...emp, breakTime: emp.breakTime + 1 }
            changed = true
          } else if (emp.shiftState === 'LUNCH') {
            updated[id] = { ...emp, lunchTime: emp.lunchTime + 1 }
            changed = true
          } else if (emp.shiftState === 'BATH') {
            updated[id] = { ...emp, bathTime: emp.bathTime + 1 }
            changed = true
          }
        })

        return changed ? updated : prev
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [])

  // Obtener estado del empleado seleccionado actual
  const currentEmpState = employeeStates[selectedEmpId] || {
    shiftState: 'NOT_STARTED',
    entradaStamp: null,
    salidaStamp: null,
    breakTime: 0,
    lunchTime: 0,
    bathTime: 0,
    history: []
  }

  const currentEmpInfo = mockEmployees.find(e => e.id === selectedEmpId) || mockEmployees[0]

  // Formatear segundos a HH:MM:SS
  const formatTimer = (totalSeconds: number) => {
    const hrs = Math.floor(totalSeconds / 3600)
    const mins = Math.floor((totalSeconds % 3600) / 60)
    const secs = totalSeconds % 60
    return [
      hrs.toString().padStart(2, '0'),
      mins.toString().padStart(2, '0'),
      secs.toString().padStart(2, '0')
    ].join(':')
  }

  // Obtener hora en formato string local
  const getFormattedStamp = () => {
    return new Date().toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit', hour12: true })
  }

  // ACCIONES DEL CONTROL DE JORNADA

  const handleMarcarEntrada = () => {
    const nowStr = getFormattedStamp()
    setEmployeeStates(prev => ({
      ...prev,
      [selectedEmpId]: {
        ...prev[selectedEmpId],
        shiftState: 'WORKING',
        entradaStamp: nowStr,
        history: [{ type: 'ENTRADA', time: nowStr }]
      }
    }))
  }

  const handleToggleBreak = () => {
    const nowStr = getFormattedStamp()
    const isStarting = currentEmpState.shiftState !== 'BREAK'

    setEmployeeStates(prev => {
      const emp = prev[selectedEmpId]
      if (isStarting) {
        return {
          ...prev,
          [selectedEmpId]: {
            ...emp,
            shiftState: 'BREAK',
            history: [...emp.history, { type: 'INICIO BREAK', time: nowStr }]
          }
        }
      } else {
        const breakDurationMin = Math.round(emp.breakTime / 60)
        return {
          ...prev,
          [selectedEmpId]: {
            ...emp,
            shiftState: 'WORKING',
            history: [...emp.history, { 
              type: 'BREAK COMPLETO', 
              time: `${emp.history[emp.history.length - 1].time} - ${nowStr}`, 
              duration: `${breakDurationMin}m` 
            }]
          }
        }
      }
    })
  }

  const handleToggleAlmuerzo = () => {
    const nowStr = getFormattedStamp()
    const isStarting = currentEmpState.shiftState !== 'LUNCH'

    setEmployeeStates(prev => {
      const emp = prev[selectedEmpId]
      if (isStarting) {
        return {
          ...prev,
          [selectedEmpId]: {
            ...emp,
            shiftState: 'LUNCH',
            history: [...emp.history, { type: 'INICIO ALMUERZO', time: nowStr }]
          }
        }
      } else {
        const lunchDurationMin = Math.round(emp.lunchTime / 60)
        return {
          ...prev,
          [selectedEmpId]: {
            ...emp,
            shiftState: 'WORKING',
            history: [...emp.history, { 
              type: 'ALMUERZO COMPLETO', 
              time: `${emp.history[emp.history.length - 1].time} - ${nowStr}`, 
              duration: `${lunchDurationMin}m` 
            }]
          }
        }
      }
    })
  }

  const handleToggleBaño = () => {
    const nowStr = getFormattedStamp()
    const isStarting = currentEmpState.shiftState !== 'BATH'

    setEmployeeStates(prev => {
      const emp = prev[selectedEmpId]
      if (isStarting) {
        return {
          ...prev,
          [selectedEmpId]: {
            ...emp,
            shiftState: 'BATH',
            history: [...emp.history, { type: 'IR AL BAÑO', time: nowStr }]
          }
        }
      } else {
        const bathDurationMin = Math.round(emp.bathTime / 60)
        return {
          ...prev,
          [selectedEmpId]: {
            ...emp,
            shiftState: 'WORKING',
            history: [...emp.history, { 
              type: 'BAÑO', 
              time: `${emp.history[emp.history.length - 1].time} - ${nowStr}`, 
              duration: `${bathDurationMin}m` 
            }]
          }
        }
      }
    })
  }

  const handleMarcarSalida = () => {
    const nowStr = getFormattedStamp()
    setEmployeeStates(prev => ({
      ...prev,
      [selectedEmpId]: {
        ...prev[selectedEmpId],
        shiftState: 'ENDED',
        salidaStamp: nowStr,
        history: [...prev[selectedEmpId].history, { type: 'SALIDA', time: nowStr }]
      }
    }))
  }

  // Filtrado de empleados para el selector del Supervisor
  const filteredEmployees = mockEmployees.filter(emp =>
    emp.nombre.toLowerCase().includes(searchQuery.toLowerCase()) ||
    emp.id.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className='w-full relative z-10 space-y-6 md:p-10 p-5 font-inter bg-slate-50 dark:bg-[#0b0f19] text-slate-900 dark:text-white transition-colors duration-300 min-h-full'>
      
      {/* ── HEADER ── */}
      <header className='flex flex-col md:flex-row justify-between items-start md:items-center gap-4'>
        <div className='space-y-1'>
          <h1 className='text-3xl font-black tracking-tighter uppercase text-blue-900 dark:text-white'>
            Control de Asistencia
          </h1>
          <p className='text-sm text-slate-500 dark:text-slate-400 font-medium'>
            Módulo de marcado de jornada laboral — Bienvenido, <span className='font-black text-[#0061bd] dark:text-[#60a5fa]'>Keneth David</span>
          </p>
        </div>
        <div className='text-left md:text-right bg-white dark:bg-[#1a2333] border border-slate-200 dark:border-[#2a374a] p-3 rounded-2xl shadow-sm'>
          <p className='text-3xl font-black text-blue-900 dark:text-white tabular-nums leading-none'>
            {currentTime.toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true })}
          </p>
          <p className='text-[11px] font-bold text-slate-500 dark:text-slate-400 capitalize mt-1.5 flex items-center gap-1.5 justify-start md:justify-end'>
            <CalendarIcon size={12} />
            {currentTime.toLocaleDateString('es-PE', { weekday: 'long', day: 'numeric', month: 'long' })}
          </p>
        </div>
      </header>

      <Separator className='bg-slate-200 dark:bg-[#2a374a]' />

      {/* ── SUPERVISOR PANEL: Selector de Empleados ── */}
      {isSupervisor && (
        <Card className='border-none shadow-md rounded-2xl bg-white dark:bg-[#1a2333] overflow-hidden border border-slate-200 dark:border-[#2a374a] p-5'>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <span className="inline-flex items-center gap-1.5 text-xs font-black text-[#0061bd] dark:text-[#60a5fa] uppercase tracking-wider">
                <Users size={14} /> Panel del Supervisor
              </span>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Gestionar marcas de asistencia de tu equipo</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Puedes registrar marcas en nombre de tus colaboradores.</p>
            </div>
            
            <div className="relative w-full md:w-80">
              <div className="relative">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" size={16} />
                <input
                  type="text"
                  placeholder="Buscar colaborador..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value)
                    setShowDropdown(true)
                  }}
                  onFocus={() => setShowDropdown(true)}
                  className="w-full pl-10 pr-4 py-2 text-xs font-medium bg-slate-50 dark:bg-[#0b0f19] border border-slate-200 dark:border-[#2a374a] text-slate-900 dark:text-white rounded-xl placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 transition-all shadow-sm"
                />
              </div>

              {showDropdown && (
                <div className="absolute z-50 w-full mt-2 bg-white dark:bg-[#1a2333] border border-slate-200 dark:border-[#2a374a] rounded-xl shadow-2xl overflow-hidden divide-y divide-slate-100 dark:divide-[#2a374a]">
                  {filteredEmployees.length > 0 ? (
                    filteredEmployees.map(emp => (
                      <button
                        key={emp.id}
                        onClick={() => {
                          setSelectedEmpId(emp.id)
                          setSearchQuery("")
                          setShowDropdown(false)
                        }}
                        className={`w-full text-left px-4 py-2.5 hover:bg-slate-50 dark:hover:bg-[#141b2d] flex justify-between items-center transition-colors ${
                          selectedEmpId === emp.id ? "bg-blue-50/50 dark:bg-blue-950/20" : ""
                        }`}
                      >
                        <div>
                          <p className="text-xs font-bold text-slate-900 dark:text-white">{emp.nombre}</p>
                          <p className="text-[10px] text-slate-400 dark:text-slate-500 uppercase">{emp.cargo} • {emp.area}</p>
                        </div>
                        {selectedEmpId === emp.id && <Check size={14} className="text-blue-500" />}
                      </button>
                    ))
                  ) : (
                    <div className="p-3 text-center text-xs text-slate-400 dark:text-slate-500">No se encontraron empleados.</div>
                  )}
                </div>
              )}
            </div>
          </div>
        </Card>
      )}

      {/* ── BANNER DE GESTIÓN ACTIVA PARA SUPERVISOR ── */}
      {selectedEmpId !== "self" && (
        <div className="flex items-center justify-between p-4 bg-amber-500/10 border border-amber-500/20 rounded-2xl animate-in slide-in-from-top-2 duration-300">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-amber-500 rounded-xl text-white">
              <ShieldAlert size={16} />
            </div>
            <div>
              <p className="text-xs font-black text-amber-700 dark:text-amber-400 uppercase tracking-wide">Modo de Gestión Activo</p>
              <p className="text-[11px] font-bold text-slate-700 dark:text-slate-300">
                Registrando marcas en nombre de: <span className="font-extrabold text-slate-900 dark:text-white underline">{currentEmpInfo.nombre} ({currentEmpInfo.cargo})</span>
              </p>
            </div>
          </div>
          <Button
            onClick={() => setSelectedEmpId("self")}
            className="h-8 text-[9px] font-black uppercase bg-amber-500 hover:bg-amber-600 text-white rounded-xl shadow-md transition-all hover:scale-105"
          >
            Volver a Mi Registro
          </Button>
        </div>
      )}

      {/* ── CARD PRINCIPAL: CONTROLES DE MARCAJE ── */}
      <section className='bg-white dark:bg-[#1a2333] border border-slate-200 dark:border-[#2a374a] rounded-2xl shadow-xl p-5 md:p-8 w-full transition-all duration-300'>
        <div className="flex flex-col gap-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-500/10 dark:bg-blue-400/10 text-blue-600 dark:text-blue-400 rounded-xl">
              <Clock size={20} />
            </div>
            <div>
              <h2 className="text-lg font-black text-slate-950 dark:text-white uppercase tracking-tight">Estaciones de Registro</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Marcados rápidos para registrar tu actividad laboral.</p>
            </div>
          </div>

          <Separator className="bg-slate-100 dark:bg-[#2a374a]" />

          {/* Grilla de Botones de Jornada con Estados */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            
            {/* Entrada */}
            <Button
              disabled={currentEmpState.shiftState !== 'NOT_STARTED'}
              onClick={handleMarcarEntrada}
              className={`h-36 flex flex-col items-center justify-center gap-3 rounded-2xl shadow-md border-none uppercase transition-all duration-300 transform active:scale-95 ${
                currentEmpState.shiftState === 'NOT_STARTED'
                  ? 'bg-gradient-to-br from-blue-600 to-indigo-600 text-white font-extrabold hover:scale-105 hover:shadow-lg hover:brightness-110 cursor-pointer'
                  : 'bg-slate-100 dark:bg-[#0b0f19]/30 text-slate-400 dark:text-slate-600 cursor-not-allowed opacity-50'
              }`}
            >
              <LogIn size={28} className={currentEmpState.shiftState === 'NOT_STARTED' ? "text-white" : "text-slate-400 dark:text-slate-700"} />
              <span className="text-sm font-black tracking-wide">Marcar Entrada</span>
              {currentEmpState.entradaStamp && (
                <span className="text-[10px] bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-black px-2.5 py-0.5 rounded-full lowercase tabular-nums">{currentEmpState.entradaStamp}</span>
              )}
            </Button>

            {/* Break */}
            <Button
              disabled={currentEmpState.shiftState === 'NOT_STARTED' || currentEmpState.shiftState === 'ENDED' || (currentEmpState.shiftState !== 'WORKING' && currentEmpState.shiftState !== 'BREAK')}
              onClick={handleToggleBreak}
              className={`h-36 flex flex-col items-center justify-center gap-3 rounded-2xl shadow-md border-none uppercase transition-all duration-300 transform active:scale-95 ${
                currentEmpState.shiftState === 'BREAK'
                  ? 'bg-gradient-to-br from-rose-500 to-red-600 text-white font-extrabold hover:scale-105 hover:shadow-lg animate-pulse cursor-pointer'
                  : currentEmpState.shiftState === 'WORKING'
                  ? 'bg-gradient-to-br from-amber-500 to-orange-500 text-white font-bold hover:scale-105 hover:shadow-lg cursor-pointer'
                  : 'bg-slate-100 dark:bg-[#0b0f19]/30 text-slate-400 dark:text-slate-600 cursor-not-allowed opacity-50'
              }`}
            >
              <Coffee size={28} />
              <span className="text-sm font-black tracking-wide">
                {currentEmpState.shiftState === 'BREAK' ? 'Fin Break' : 'Iniciar Break'}
              </span>
              {currentEmpState.breakTime > 0 && (
                <span className="text-[10px] bg-white/20 text-white font-black px-2.5 py-0.5 rounded-full tabular-nums">
                  {formatTimer(currentEmpState.breakTime)}
                </span>
              )}
            </Button>

            {/* Almuerzo */}
            <Button
              disabled={currentEmpState.shiftState === 'NOT_STARTED' || currentEmpState.shiftState === 'ENDED' || (currentEmpState.shiftState !== 'WORKING' && currentEmpState.shiftState !== 'LUNCH')}
              onClick={handleToggleAlmuerzo}
              className={`h-36 flex flex-col items-center justify-center gap-3 rounded-2xl shadow-md border-none uppercase transition-all duration-300 transform active:scale-95 ${
                currentEmpState.shiftState === 'LUNCH'
                  ? 'bg-gradient-to-br from-rose-500 to-red-600 text-white font-extrabold hover:scale-105 hover:shadow-lg animate-pulse cursor-pointer'
                  : currentEmpState.shiftState === 'WORKING'
                  ? 'bg-gradient-to-br from-purple-500 to-indigo-500 text-white font-bold hover:scale-105 hover:shadow-lg cursor-pointer'
                  : 'bg-slate-100 dark:bg-[#0b0f19]/30 text-slate-400 dark:text-slate-600 cursor-not-allowed opacity-50'
              }`}
            >
              <Utensils size={28} />
              <span className="text-sm font-black tracking-wide">
                {currentEmpState.shiftState === 'LUNCH' ? 'Fin Almuerzo' : 'Iniciar Almuerzo'}
              </span>
              {currentEmpState.lunchTime > 0 && (
                <span className="text-[10px] bg-white/20 text-white font-black px-2.5 py-0.5 rounded-full tabular-nums">
                  {formatTimer(currentEmpState.lunchTime)}
                </span>
              )}
            </Button>

            {/* Baño */}
            <Button
              disabled={currentEmpState.shiftState === 'NOT_STARTED' || currentEmpState.shiftState === 'ENDED' || (currentEmpState.shiftState !== 'WORKING' && currentEmpState.shiftState !== 'BATH')}
              onClick={handleToggleBaño}
              className={`h-36 flex flex-col items-center justify-center gap-3 rounded-2xl shadow-md border-none uppercase transition-all duration-300 transform active:scale-95 ${
                currentEmpState.shiftState === 'BATH'
                  ? 'bg-gradient-to-br from-rose-500 to-red-600 text-white font-extrabold hover:scale-105 hover:shadow-lg animate-pulse cursor-pointer'
                  : currentEmpState.shiftState === 'WORKING'
                  ? 'bg-gradient-to-br from-teal-500 to-emerald-500 text-white font-bold hover:scale-105 hover:shadow-lg cursor-pointer'
                  : 'bg-slate-100 dark:bg-[#0b0f19]/30 text-slate-400 dark:text-slate-600 cursor-not-allowed opacity-50'
              }`}
            >
              <Bath size={28} />
              <span className="text-sm font-black tracking-wide">
                {currentEmpState.shiftState === 'BATH' ? 'Regresar de Baño' : 'Ir al Baño'}
              </span>
              {currentEmpState.bathTime > 0 && (
                <span className="text-[10px] bg-white/20 text-white font-black px-2.5 py-0.5 rounded-full tabular-nums">
                  {formatTimer(currentEmpState.bathTime)}
                </span>
              )}
            </Button>

            {/* Salida */}
            <Button
              disabled={currentEmpState.shiftState !== 'WORKING'}
              onClick={handleMarcarSalida}
              className={`h-36 flex flex-col items-center justify-center gap-3 rounded-2xl shadow-md border-none uppercase transition-all duration-300 transform active:scale-95 ${
                currentEmpState.shiftState === 'WORKING'
                  ? 'bg-gradient-to-br from-[#cc0000] to-rose-600 text-white font-extrabold hover:scale-105 hover:shadow-lg cursor-pointer'
                  : 'bg-slate-100 dark:bg-[#0b0f19]/30 text-slate-400 dark:text-slate-600 cursor-not-allowed opacity-50'
              }`}
            >
              <LogOut size={28} className={currentEmpState.shiftState === 'WORKING' ? "text-white" : "text-slate-400 dark:text-slate-700"} />
              <span className="text-sm font-black tracking-wide">Marcar Salida</span>
              {currentEmpState.salidaStamp && (
                <span className="text-[10px] bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-black px-2.5 py-0.5 rounded-full lowercase tabular-nums">{currentEmpState.salidaStamp}</span>
              )}
            </Button>

          </div>

          {/* ── CRONÓMETROS ACTIVOS DETALLADOS ABAJO CON ANIMACIÓN ── */}
          {(currentEmpState.shiftState === 'BREAK' || currentEmpState.shiftState === 'LUNCH' || currentEmpState.shiftState === 'BATH') && (
            <div className="mt-4 transition-all duration-500 ease-out transform translate-y-0 opacity-100">
              
              {currentEmpState.shiftState === 'BREAK' && (
                <div className="bg-gradient-to-r from-amber-500/10 to-orange-500/10 border border-amber-500/20 p-6 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-4 shadow-sm animate-in slide-in-from-top-4 duration-300">
                  <div className="flex items-center gap-4">
                    <div className="p-3.5 bg-amber-500 text-white rounded-2xl animate-pulse shadow-md">
                      <Coffee size={24} />
                    </div>
                    <div>
                      <h4 className="text-sm font-black uppercase text-amber-600 dark:text-amber-400 tracking-wider">Break Activo</h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Midiendo el tiempo de descanso del empleado.</p>
                    </div>
                  </div>
                  <div className="text-center md:text-right">
                    <span className="text-4xl font-black font-mono tracking-wider text-amber-600 dark:text-amber-400 tabular-nums">
                      {formatTimer(currentEmpState.breakTime)}
                    </span>
                    <div className="flex items-center gap-1.5 justify-center md:justify-end text-[10px] font-black text-amber-500 uppercase mt-1">
                      <span className="h-2 w-2 rounded-full bg-amber-500 animate-ping"></span>
                      En curso
                    </div>
                  </div>
                </div>
              )}

              {currentEmpState.shiftState === 'LUNCH' && (
                <div className="bg-gradient-to-r from-purple-500/10 to-indigo-500/10 border border-purple-500/20 p-6 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-4 shadow-sm animate-in slide-in-from-top-4 duration-300">
                  <div className="flex items-center gap-4">
                    <div className="p-3.5 bg-purple-500 text-white rounded-2xl animate-pulse shadow-md">
                      <Utensils size={24} />
                    </div>
                    <div>
                      <h4 className="text-sm font-black uppercase text-purple-600 dark:text-purple-400 tracking-wider">Almuerzo Activo</h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Midiendo el tiempo de comida y alimentación.</p>
                    </div>
                  </div>
                  <div className="text-center md:text-right">
                    <span className="text-4xl font-black font-mono tracking-wider text-purple-600 dark:text-purple-400 tabular-nums">
                      {formatTimer(currentEmpState.lunchTime)}
                    </span>
                    <div className="flex items-center gap-1.5 justify-center md:justify-end text-[10px] font-black text-purple-500 uppercase mt-1">
                      <span className="h-2 w-2 rounded-full bg-purple-500 animate-ping"></span>
                      En curso
                    </div>
                  </div>
                </div>
              )}

              {currentEmpState.shiftState === 'BATH' && (
                <div className="bg-gradient-to-r from-teal-500/10 to-emerald-500/10 border border-teal-500/20 p-6 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-4 shadow-sm animate-in slide-in-from-top-4 duration-300">
                  <div className="flex items-center gap-4">
                    <div className="p-3.5 bg-teal-500 text-white rounded-2xl animate-pulse shadow-md">
                      <Bath size={24} />
                    </div>
                    <div>
                      <h4 className="text-sm font-black uppercase text-teal-600 dark:text-teal-400 tracking-wider">Tiempo de Baño Activo</h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Midiendo la estadía en los servicios higiénicos.</p>
                    </div>
                  </div>
                  <div className="text-center md:text-right">
                    <span className="text-4xl font-black font-mono tracking-wider text-teal-600 dark:text-teal-400 tabular-nums">
                      {formatTimer(currentEmpState.bathTime)}
                    </span>
                    <div className="flex items-center gap-1.5 justify-center md:justify-end text-[10px] font-black text-teal-500 uppercase mt-1">
                      <span className="h-2 w-2 rounded-full bg-teal-500 animate-ping"></span>
                      En curso
                    </div>
                  </div>
                </div>
              )}

            </div>
          )}

        </div>
      </section>

      {/* ── PANEL INFORMATIVO: REGISTROS DE HOY, ESTADÍSTICAS Y CALENDARIO ── */}
      <section className='grid grid-cols-1 xl:grid-cols-3 gap-6 items-stretch'>

        {/* 1. REGISTROS DEL DÍA EN TIEMPO REAL */}
        <Card className="border-none shadow-xl bg-white dark:bg-[#1a2333] border border-slate-200 dark:border-[#2a374a] p-6 flex flex-col">
          <CardHeader className="p-0 pb-4 flex flex-row justify-between items-start">
            <div className="space-y-1">
              <h3 className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-tight flex items-center gap-2">
                <Clock size={18} className="text-blue-500" />
                Marcas Registradas
              </h3>
              <p className="text-xs text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider">
                Hoy: {currentTime.toLocaleDateString('es-PE', { day: 'numeric', month: 'long', year: 'numeric' })}
              </p>
            </div>
          </CardHeader>
          <Separator className="bg-slate-100 dark:bg-[#2a374a] mb-4" />
          <CardContent className="p-0 flex-1 flex flex-col justify-between">
            {currentEmpState.history.length > 0 ? (
              <div className="space-y-3.5">
                {currentEmpState.history.map((hist, idx) => (
                  <div key={idx} className="flex items-center justify-between p-3.5 bg-slate-50 dark:bg-[#0b0f19]/40 border border-slate-100 dark:border-[#2a374a]/40 rounded-xl hover:shadow-sm transition-all">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-xl text-white ${
                        hist.type.includes('ENTRADA') ? 'bg-blue-500' :
                        hist.type.includes('BREAK') ? 'bg-amber-500' :
                        hist.type.includes('ALMUERZO') ? 'bg-purple-500' :
                        hist.type.includes('BAÑO') ? 'bg-teal-500' : 'bg-rose-500'
                      }`}>
                        {hist.type.includes('ENTRADA') ? <LogIn size={14} /> :
                         hist.type.includes('BREAK') ? <Coffee size={14} /> :
                         hist.type.includes('ALMUERZO') ? <Utensils size={14} /> :
                         hist.type.includes('BAÑO') ? <Bath size={14} /> : <LogOut size={14} />}
                      </div>
                      <div>
                        <p className="text-[11px] font-black text-slate-800 dark:text-slate-200 uppercase tracking-wide leading-tight">{hist.type}</p>
                        <p className="text-[9px] text-slate-400 dark:text-slate-500 font-bold tracking-tighter uppercase mt-0.5">{hist.time}</p>
                      </div>
                    </div>
                    {hist.duration && (
                      <span className="text-[10px] font-black uppercase bg-blue-50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400 px-3 py-1 rounded-full">{hist.duration}</span>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center py-12 text-center">
                <Clock size={40} className="text-slate-300 dark:text-slate-700 animate-pulse mb-3" />
                <p className="text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-wider">Sin Marcados Registrados</p>
                <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1 max-w-[200px]">Marque la Entrada para iniciar el reporte del día.</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* 2. COLUMNA ESTADÍSTICAS DEL MES */}
        <div className='flex flex-col justify-between p-6 bg-white dark:bg-[#1a2333] border border-slate-200 dark:border-[#2a374a] rounded-2xl shadow-xl'>
          <h2 className="text-sky-500 dark:text-[#60a5fa] font-black text-lg uppercase tracking-tight flex items-center justify-between">
            <span>Estadísticas del Mes</span>
            <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 capitalize">Febrero 2026</span>
          </h2>

          <Separator className='bg-slate-100 dark:bg-[#2a374a] my-4' />

          <div className='flex flex-col gap-3 flex-1 justify-between'>
            {[
              { label: 'Asistencias', val: '18', color: 'text-emerald-500' },
              { label: 'Puntualidad', val: '94.6%', color: 'text-blue-500' },
              { label: 'Tardanzas', val: '2', color: 'text-amber-500' },
              { label: 'Faltas', val: '0', color: 'text-rose-500' },
              { label: 'Tiempo Tardanza', val: '00:12:45', color: 'text-slate-800 dark:text-slate-300' },
              { label: 'Exceso de Baño', val: '00:00:00', color: 'text-slate-800 dark:text-slate-300' }
            ].map((st, index) => (
              <div key={index} className="flex items-center justify-between p-3.5 bg-slate-50 dark:bg-[#0b0f19]/40 border border-slate-100 dark:border-[#2a374a]/40 rounded-xl hover:shadow-sm transition-all">
                <span className="text-slate-500 dark:text-slate-400 text-xs font-semibold uppercase">{st.label}</span>
                <span className={`font-black text-base tabular-nums ${st.color}`}>
                  {st.val}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* 3. COLUMNA CALENDARIO DE ASISTENCIA */}
        <div className='bg-white dark:bg-[#1a2333] border border-slate-200 dark:border-[#2a374a] rounded-2xl overflow-hidden p-6 shadow-xl flex flex-col'>
          <h3 className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-tight flex items-center gap-2 mb-4">
            <CalendarIcon size={18} className="text-emerald-500" />
            Calendario de Marcas
          </h3>
          <div className="flex-1 w-full bg-slate-50 dark:bg-[#0b0f19]/30 rounded-xl p-2 border border-slate-100 dark:border-[#2a374a]/40">
            <AttendanceCalendar />
          </div>
        </div>

      </section>

      {/* ── ACCESOS RÁPIDOS REDIRECCIÓN ── */}
      <section className="space-y-4">
        <h3 className="text-base font-black text-slate-900 dark:text-white uppercase tracking-tight flex items-center gap-2">
          <ArrowUpRight size={18} className="text-[#0061bd]" /> Acceso Rápido Administrativo
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <a
            href="/documentos"
            className="flex items-center gap-4 p-5 bg-gradient-to-br from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white rounded-2xl shadow-md hover:shadow-lg hover:scale-[1.02] active:scale-[0.98] transition-all group"
          >
            <div className="p-3.5 bg-white/10 rounded-xl group-hover:bg-white/20 transition-colors">
              <FileText size={22} className="text-white" />
            </div>
            <div className="text-left">
              <h4 className="text-sm font-black uppercase tracking-wider">Documentos y Contratos</h4>
              <p className="text-[11px] text-white/85 font-medium mt-0.5">Consulta de firmas, contratos de trabajo y normativas.</p>
            </div>
            <ArrowUpRight size={16} className="ml-auto opacity-60 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
          </a>

          <a
            href="/honorarios"
            className="flex items-center gap-4 p-5 bg-gradient-to-br from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white rounded-2xl shadow-md hover:shadow-lg hover:scale-[1.02] active:scale-[0.98] transition-all group"
          >
            <div className="p-3.5 bg-white/10 rounded-xl group-hover:bg-white/20 transition-colors">
              <Receipt size={22} className="text-white" />
            </div>
            <div className="text-left">
              <h4 className="text-sm font-black uppercase tracking-wider">Recibos por Honorarios</h4>
              <p className="text-[11px] text-white/85 font-medium mt-0.5">Envío y consulta de tus comprobantes de pago de nómina.</p>
            </div>
            <ArrowUpRight size={16} className="ml-auto opacity-60 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
          </a>
        </div>
      </section>

    </div>
  )
}