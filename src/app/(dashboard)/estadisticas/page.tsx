"use client"
import * as React from "react"
import { useState, useEffect, useMemo } from "react"
import { Users, Clock, XCircle, FileText, Receipt, ShieldAlert, Award, Lock, LogIn, Calendar as CalendarIcon, CheckCircle2, UserCheck, HelpCircle } from "lucide-react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Separator } from "@/components/ui/separator"
import Link from "next/link"

// Default mock database containing role details, stats, calendar, and timestamps
const DEFAULT_EMPLOYEE_DATA: Record<string, any> = {
  "Keneth David": {
    cargo: "Asesor de Ventas",
    area: "RRHH",
    tipoEmpleado: "Administrativo",
    shiftState: "NOT_STARTED",
    breakLunchSeconds: 3900, // 01:05:00
    bathSeconds: 164, // 2:44
    breakStartTime: 0,
    bathStartTime: 0,
    registeredTimes: {
      entrada: "--:--",
      breakInicio: "--:--",
      breakFin: "--:--",
      almuerzoInicio: "--:--",
      almuerzoFin: "--:--",
      bañoInicio: "--:--",
      bañoFin: "--:--",
      salida: "--:--"
    },
    metrics: {
      asistencias: "20 / 22",
      puntualidad: "95%",
      tardanzas: "1",
      faltas: "3",
      tiempoTardanza: "01:05:00",
      excesoBano: "2:44"
    },
    calendar: [
      { dia: 2, valor: "08:00", tipo: "asistencia", mes: "10", anio: "2025" },
      { dia: 3, valor: "08:15", tipo: "tardanza", mes: "10", anio: "2025" },
      { dia: 8, valor: "FALTA", tipo: "falta", mes: "10", anio: "2025" },
      { dia: 15, valor: "07:55", tipo: "asistencia", mes: "10", anio: "2025" },
      { dia: 17, valor: "08:22", tipo: "tardanza", mes: "10", anio: "2025" }
    ]
  },
  "María López": {
    cargo: "Analista Senior",
    area: "Operaciones",
    tipoEmpleado: "Operativo",
    shiftState: "NOT_STARTED",
    breakLunchSeconds: 2700, // 00:45:00
    bathSeconds: 120, // 2:00
    breakStartTime: 0,
    bathStartTime: 0,
    registeredTimes: {
      entrada: "--:--",
      breakInicio: "--:--",
      breakFin: "--:--",
      almuerzoInicio: "--:--",
      almuerzoFin: "--:--",
      bañoInicio: "--:--",
      bañoFin: "--:--",
      salida: "--:--"
    },
    metrics: {
      asistencias: "21 / 22",
      puntualidad: "98%",
      tardanzas: "0",
      faltas: "1",
      tiempoTardanza: "00:45:00",
      excesoBano: "2:00"
    },
    calendar: [
      { dia: 2, valor: "07:50", tipo: "asistencia", mes: "10", anio: "2025" },
      { dia: 8, valor: "FALTA", tipo: "falta", mes: "10", anio: "2025" },
      { dia: 15, valor: "08:02", tipo: "asistencia", mes: "10", anio: "2025" }
    ]
  },
  "Carlos Paredes": {
    cargo: "Auxiliar Técnico",
    area: "Operaciones",
    tipoEmpleado: "Operativo",
    shiftState: "NOT_STARTED",
    breakLunchSeconds: 3200, // 00:53:20
    bathSeconds: 300, // 5:00
    breakStartTime: 0,
    bathStartTime: 0,
    registeredTimes: {
      entrada: "--:--",
      breakInicio: "--:--",
      breakFin: "--:--",
      almuerzoInicio: "--:--",
      almuerzoFin: "--:--",
      bañoInicio: "--:--",
      bañoFin: "--:--",
      salida: "--:--"
    },
    metrics: {
      asistencias: "19 / 22",
      puntualidad: "90%",
      tardanzas: "2",
      faltas: "3",
      tiempoTardanza: "00:53:20",
      excesoBano: "5:00"
    },
    calendar: [
      { dia: 3, valor: "08:30", tipo: "tardanza", mes: "10", anio: "2025" },
      { dia: 15, valor: "FALTA", tipo: "falta", mes: "10", anio: "2025" }
    ]
  },
  "Ana Torres": {
    cargo: "Supervisor de Ventas",
    area: "Ventas",
    tipoEmpleado: "Supervisión",
    shiftState: "NOT_STARTED",
    breakLunchSeconds: 3600, // 01:00:00
    bathSeconds: 90, // 1:30
    breakStartTime: 0,
    bathStartTime: 0,
    registeredTimes: {
      entrada: "--:--",
      breakInicio: "--:--",
      breakFin: "--:--",
      almuerzoInicio: "--:--",
      almuerzoFin: "--:--",
      bañoInicio: "--:--",
      bañoFin: "--:--",
      salida: "--:--"
    },
    metrics: {
      asistencias: "22 / 22",
      puntualidad: "100%",
      tardanzas: "0",
      faltas: "0",
      tiempoTardanza: "01:00:00",
      excesoBano: "1:30"
    },
    calendar: [
      { dia: 2, valor: "07:45", tipo: "asistencia", mes: "10", anio: "2025" },
      { dia: 16, valor: "07:50", tipo: "asistencia", mes: "10", anio: "2025" }
    ]
  }
}

const tiposEmpleado = ["Administrativo", "Operativo", "Supervisión"]
const cargos = ["Asesor de Ventas", "Analista Senior", "Auxiliar Técnico", "Supervisor de Ventas"]
const areas = ["RRHH", "Sistemas", "Ventas", "Operaciones"]
const meses = [
  { value: "1", label: "Enero" },
  { value: "2", label: "Febrero" },
  { value: "3", label: "Marzo" },
  { value: "4", label: "Abril" },
  { value: "5", label: "Mayo" },
  { value: "6", label: "Junio" },
  { value: "7", label: "Julio" },
  { value: "8", label: "Agosto" },
  { value: "9", label: "Setiembre" },
  { value: "10", label: "Octubre" },
  { value: "11", label: "Noviembre" },
  { value: "12", label: "Diciembre" },
]
const anios = ["2024", "2025", "2026"]
const dias = Array.from({ length: 31 }, (_, index) => String(index + 1))

const getDaysInMonth = (year: number, month: number) => new Date(year, month, 0).getDate()

export default function EstadisticasPage() {
  const [currentTime, setCurrentTime] = useState(new Date())
  const [tipoEmpleado, setTipoEmpleado] = useState("")
  const [cargo, setCargo] = useState("")
  const [area, setArea] = useState("")
  const [anio, setAnio] = useState("2025")
  const [mes, setMes] = useState("10")
  const [dia, setDia] = useState("")

  // Master unified role & selection states
  const [userRole, setUserRole] = useState<string>("employee")
  const [selectedEmployee, setSelectedEmployee] = useState<string>("Keneth David")
  const [employeeDb, setEmployeeDb] = useState<Record<string, any>>(DEFAULT_EMPLOYEE_DATA)
  const [timeFilter, setTimeFilter] = useState("semana")

  // Load user role and state map from localStorage on mount (SSR safe)
  useEffect(() => {
    if (typeof window !== "undefined") {
      const role = localStorage.getItem("userRole") || "employee"
      setUserRole(role)

      const savedDb = localStorage.getItem("majo_attendance_db")
      if (savedDb) {
        try {
          const parsed = JSON.parse(savedDb)
          const now = Date.now()
          const updated = { ...parsed }

          // Sync running wall-clock stopwatch times when returning
          Object.keys(updated).forEach((emp) => {
            const data = updated[emp]
            if (data.shiftState === "BREAK" || data.shiftState === "LUNCH") {
              if (data.breakStartTime) {
                const elapsed = Math.floor((now - data.breakStartTime) / 1000)
                data.breakLunchSeconds = (data.breakLunchSeconds || 3900) + elapsed
                data.breakStartTime = now // reset start time to prevent double accumulations
              }
            } else if (data.shiftState === "BATH") {
              if (data.bathStartTime) {
                const elapsed = Math.floor((now - data.bathStartTime) / 1000)
                data.bathSeconds = (data.bathSeconds || 164) + elapsed
                data.bathStartTime = now
              }
            }
          })
          setEmployeeDb(updated)
        } catch (e) {
          console.error("Failed to parse attendance DB from localStorage", e)
        }
      }
    }
  }, [])

  // Auto-restrict employee selection to self
  useEffect(() => {
    if (userRole === "employee") {
      setSelectedEmployee("Keneth David")
    }
  }, [userRole])

  // Clock ticks every second
  useEffect(() => {
    const clock = setInterval(() => {
      setCurrentTime(new Date())
    }, 1000)
    return () => clearInterval(clock)
  }, [])

  // Dynamic global stopwatch interval: ticks for all employees actively in an incremental state
  useEffect(() => {
    const timer = setInterval(() => {
      setEmployeeDb((prev) => {
        let changed = false
        const updated = { ...prev }
        Object.keys(updated).forEach((empName) => {
          const data = updated[empName]
          if (data.shiftState === "BREAK" || data.shiftState === "LUNCH") {
            data.breakLunchSeconds = (data.breakLunchSeconds || 0) + 1
            changed = true
          } else if (data.shiftState === "BATH") {
            data.bathSeconds = (data.bathSeconds || 0) + 1
            changed = true
          }
        })
        if (changed && typeof window !== "undefined") {
          localStorage.setItem("majo_attendance_db", JSON.stringify(updated))
        }
        return changed ? updated : prev
      })
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  // Active employee metadata and states
  const empData = employeeDb[selectedEmployee] || DEFAULT_EMPLOYEE_DATA["Keneth David"]
  const shiftState = empData.shiftState || "NOT_STARTED"

  const formattedTime = currentTime.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: true })
  const formattedDate = currentTime.toLocaleDateString("es-PE", { weekday: "long", day: "numeric", month: "long", year: "numeric" })

  const monthLabel = meses.find((item) => item.value === mes)?.label ?? "Octubre"
  const daysInMonth = getDaysInMonth(Number(anio), Number(mes))
  const firstWeekday = new Date(Number(anio), Number(mes) - 1, 1).getDay()

  // Filter dynamic list of employees for search
  const filteredEmployees = useMemo(() => {
    return Object.keys(employeeDb).filter((empName) => {
      const data = employeeDb[empName]
      return (
        (!tipoEmpleado || data.tipoEmpleado === tipoEmpleado) &&
        (!cargo || data.cargo === cargo) &&
        (!area || data.area === area)
      )
    })
  }, [employeeDb, tipoEmpleado, cargo, area])

  // Filter calendar cells
  const filteredCalendarData = useMemo(() => {
    return (empData.calendar || []).filter((item: any) => {
      if (item.mes !== mes || item.anio !== anio) return false
      if (timeFilter === "dia") {
        const targetDay = dia ? Number(dia) : 22
        return item.dia === targetDay
      } else if (timeFilter === "semana") {
        const targetDay = dia ? Number(dia) : 22
        return Math.abs(item.dia - targetDay) <= 3
      }
      return true
    })
  }, [mes, anio, dia, timeFilter, empData.calendar])

  // Helper to save database changes
  const saveEmployeeFields = (fields: Partial<any>) => {
    setEmployeeDb((prev) => {
      const updated = {
        ...prev,
        [selectedEmployee]: {
          ...prev[selectedEmployee],
          ...fields
        }
      }
      if (typeof window !== "undefined") {
        localStorage.setItem("majo_attendance_db", JSON.stringify(updated))
      }
      return updated
    })
  }

  // Handle shifts events
  const handleMarkAction = (action: string) => {
    const timeString = new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: true })
    const nowTimestamp = Date.now()

    let newState = shiftState
    const newReg = { ...empData.registeredTimes }
    let newCalendar = [...(empData.calendar || [])]
    const newMetrics = { ...empData.metrics }

    if (action === "entrada") {
      newState = "WORKING"
      newReg.entrada = timeString
      // Insert calendar entry on day 22 for active test visual
      const exists = newCalendar.some((c) => c.dia === 22 && c.mes === mes && c.anio === anio)
      if (!exists) {
        newCalendar.push({
          dia: 22,
          valor: new Date().toLocaleTimeString("es-PE", { hour: "2-digit", minute: "2-digit", hour12: false }),
          tipo: "asistencia",
          mes: mes,
          anio: anio
        })
      }
    } else if (action === "salida") {
      newState = "ENDED"
      newReg.salida = timeString
    } else if (action === "break_start") {
      newState = "BREAK"
      newReg.breakInicio = timeString
      empData.breakStartTime = nowTimestamp
    } else if (action === "break_fin") {
      newState = "WORKING"
      newReg.breakFin = timeString
    } else if (action === "almuerzo_start") {
      newState = "LUNCH"
      newReg.almuerzoInicio = timeString
      empData.breakStartTime = nowTimestamp
    } else if (action === "almuerzo_fin") {
      newState = "WORKING"
      newReg.almuerzoFin = timeString
    } else if (action === "baño_start") {
      newState = "BATH"
      newReg.bañoInicio = timeString
      empData.bathStartTime = nowTimestamp
    } else if (action === "baño_fin") {
      newState = "WORKING"
      newReg.bañoFin = timeString
    }

    saveEmployeeFields({
      shiftState: newState,
      registeredTimes: newReg,
      calendar: newCalendar,
      breakStartTime: empData.breakStartTime,
      bathStartTime: empData.bathStartTime
    })
  }

  // Format stopwatch integers
  const formatTimeHMS = (totalSeconds: number) => {
    const hrs = Math.floor(totalSeconds / 3600)
    const mins = Math.floor((totalSeconds % 3600) / 60)
    const secs = totalSeconds % 60
    return `${String(hrs).padStart(2, "0")}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`
  }

  const formatTimeMS = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60)
    const secs = totalSeconds % 60
    return `${mins}:${String(secs).padStart(2, "0")}`
  }

  // Dynamic filter for metrics card
  const getMetricsValue = (metricType: string) => {
    const isStarted = shiftState !== "NOT_STARTED"

    if (metricType === "Asistencias") {
      if (timeFilter === "dia") return isStarted ? "1 / 1" : "0 / 1"
      if (timeFilter === "semana") return isStarted ? "6 / 6" : "5 / 6"
      return empData.metrics.asistencias
    }
    if (metricType === "Puntualidad") {
      if (timeFilter === "dia") return isStarted ? "100%" : "0%"
      if (timeFilter === "semana") return "96%"
      return empData.metrics.puntualidad
    }
    if (metricType === "Tardanza") {
      if (timeFilter === "dia") return "0"
      if (timeFilter === "semana") return "1"
      return empData.metrics.tardanzas
    }
    if (metricType === "Faltas") {
      if (timeFilter === "dia") return "0"
      if (timeFilter === "semana") return "0"
      return empData.metrics.faltas
    }
    if (metricType === "Tiempo Tardanza") {
      if (shiftState === "BREAK" || shiftState === "LUNCH") {
        return formatTimeHMS(empData.breakLunchSeconds)
      }
      if (timeFilter === "dia") return "00:15:00"
      if (timeFilter === "semana") return formatTimeHMS(empData.breakLunchSeconds)
      return empData.metrics.tiempoTardanza
    }
    if (metricType === "Exceso de Baño") {
      if (shiftState === "BATH") {
        return formatTimeMS(empData.bathSeconds)
      }
      if (timeFilter === "dia") return "0:05"
      if (timeFilter === "semana") return formatTimeMS(empData.bathSeconds)
      return empData.metrics.excesoBano
    }
    return ""
  }

  const handleClearFilters = () => {
    if (userRole !== "employee") {
      setTipoEmpleado("")
      setCargo("")
      setArea("")
      setAnio("2025")
      setMes("10")
      setDia("")
    }
  }

  return (
    <div className="w-full min-h-[calc(100vh-1rem)] p-4 md:p-8 flex flex-col gap-6 font-inter bg-[#0b0f19] text-white dark:bg-[#0b0f19] dark:text-white transition-colors duration-300">
      
      {/* 1. ENCABEZADO PREMIUM: Saludo, cargo, fecha y reloj AM/PM */}
      <header className="flex flex-wrap justify-between items-start gap-4 bg-[#151c2c] border border-[#243049] rounded-xl p-5 shadow-lg">
        <div className="space-y-1">
          <p className="text-xs font-black text-[#00e5ff] tracking-widest uppercase">Módulo de Control de Asistencia</p>
          <h1 className="text-3xl font-black tracking-tight text-white leading-none">
            ¡Hola, {selectedEmployee}!
          </h1>
          <p className="text-xs text-slate-400 font-bold mt-1">
            Cargo: <span className="text-[#00e5ff]">{empData.cargo}</span> · Área: <span className="text-[#00e5ff]">{empData.area}</span> · Fecha: <span className="text-slate-200">{formattedDate}</span>
          </p>
        </div>
        <div className="text-right flex flex-col items-end">
          <div className="bg-[#0b0f19] border border-[#243049] rounded-lg px-4 py-2 flex items-center justify-center shadow-inner">
            <p className="text-3xl font-black text-[#00e5ff] leading-none tracking-wider tabular-nums font-mono">
              {formattedTime}
            </p>
          </div>
          <span className="text-[10px] font-bold text-slate-400 mt-1 uppercase tracking-widest">Hora Oficial de Servidor</span>
        </div>
      </header>

      {/* FILTROS DE BÚSQUEDA / SELECCIONADOR */}
      <Card className="border border-[#243049] shadow-lg rounded-xl p-5 bg-[#151c2c]">
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#243049] pb-3">
            <div className="flex items-center gap-2">
              <div className="h-2 w-2 rounded-full bg-[#00e5ff] animate-pulse" />
              <h3 className="text-xs font-bold text-white uppercase tracking-widest">Filtros de Búsqueda y Gestión</h3>
            </div>
            {userRole !== "employee" && (
              <Button onClick={handleClearFilters} variant="outline" className="text-slate-300 dark:text-slate-300 font-black text-[10px] px-5 h-8 rounded-md border-[#243049] bg-[#0b0f19] hover:bg-[#1e293b] shadow-sm uppercase cursor-pointer">
                Restablecer Filtros
              </Button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-8 gap-3">
            {/* Employee Lock Profile or active Search Combobox */}
            {userRole === "employee" ? (
              <div className="col-span-1 md:col-span-3 lg:col-span-4 xl:col-span-5 flex items-center gap-3 bg-[#0b0f19]/80 px-4 py-2 rounded-lg border border-[#243049] shadow-inner">
                <Lock size={14} className="text-[#00e5ff]" />
                <div>
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">PERFIL BLOQUEADO (EMPLEADO)</p>
                  <p className="text-xs font-bold text-white">Sesión activa como: {selectedEmployee}</p>
                </div>
              </div>
            ) : (
              <>
                <div className="space-y-1.5 w-full">
                  <label className="text-[10px] font-black text-slate-300 uppercase ml-1">Tipo Empleado</label>
                  <Select onValueChange={setTipoEmpleado} value={tipoEmpleado}>
                    <SelectTrigger className="w-full bg-[#0b0f19] border border-[#243049] text-xs font-semibold text-white shadow-sm h-9 rounded-md"><SelectValue placeholder="Seleccione..." /></SelectTrigger>
                    <SelectContent className="bg-[#151c2c] border border-[#243049] text-white">
                      {tiposEmpleado.map((item) => (
                        <SelectItem key={item} value={item} className="font-bold uppercase text-[11px] hover:bg-[#24334a]">{item}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5 w-full">
                  <label className="text-[10px] font-black text-slate-300 uppercase ml-1">Cargo</label>
                  <Select onValueChange={setCargo} value={cargo}>
                    <SelectTrigger className="w-full bg-[#0b0f19] border border-[#243049] text-xs font-semibold text-white shadow-sm h-9 rounded-md"><SelectValue placeholder="Seleccione..." /></SelectTrigger>
                    <SelectContent className="bg-[#151c2c] border border-[#243049] text-white">
                      {cargos.map((item) => (
                        <SelectItem key={item} value={item} className="font-bold uppercase text-[11px] hover:bg-[#24334a]">{item}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5 w-full">
                  <label className="text-[10px] font-black text-slate-300 uppercase ml-1">Área</label>
                  <Select onValueChange={setArea} value={area}>
                    <SelectTrigger className="w-full bg-[#0b0f19] border border-[#243049] text-xs font-semibold text-white shadow-sm h-9 rounded-md"><SelectValue placeholder="Seleccione..." /></SelectTrigger>
                    <SelectContent className="bg-[#151c2c] border border-[#243049] text-white">
                      {areas.map((item) => (
                        <SelectItem key={item} value={item} className="font-bold uppercase text-[11px] hover:bg-[#24334a]">{item}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5 w-full md:col-span-2">
                  <label className="text-[10px] font-black text-slate-300 uppercase ml-1 flex items-center gap-1 text-[#00e5ff]">
                    <UserCheck size={12} /> Colaborador a Gestionar
                  </label>
                  <Select onValueChange={setSelectedEmployee} value={selectedEmployee}>
                    <SelectTrigger className="w-full bg-[#0b0f19] border border-[#243049] text-xs font-bold text-white shadow-sm h-9 rounded-md"><SelectValue placeholder="Seleccione..." /></SelectTrigger>
                    <SelectContent className="bg-[#151c2c] border border-[#243049] text-white">
                      {filteredEmployees.map((emp) => (
                        <SelectItem key={emp} value={emp} className="font-bold uppercase text-[11px] hover:bg-[#24334a]">
                          {emp} ({employeeDb[emp]?.cargo})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </>
            )}

            <div className="space-y-1.5 w-full">
              <label className="text-[10px] font-black text-slate-300 uppercase ml-1">Año</label>
              <Select onValueChange={setAnio} value={anio}>
                <SelectTrigger className="w-full bg-[#0b0f19] border border-[#243049] text-xs font-semibold text-white shadow-sm h-9 rounded-md"><SelectValue placeholder="Seleccione..." /></SelectTrigger>
                <SelectContent className="bg-[#151c2c] border border-[#243049] text-white">
                  {anios.map((item) => (
                    <SelectItem key={item} value={item} className="font-bold uppercase text-[11px] hover:bg-[#24334a]">{item}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5 w-full">
              <label className="text-[10px] font-black text-slate-300 uppercase ml-1">Mes</label>
              <Select onValueChange={setMes} value={mes}>
                <SelectTrigger className="w-full bg-[#0b0f19] border border-[#243049] text-xs font-semibold text-white shadow-sm h-9 rounded-md"><SelectValue placeholder="Seleccione..." /></SelectTrigger>
                <SelectContent className="bg-[#151c2c] border border-[#243049] text-white">
                  {meses.map((item) => (
                    <SelectItem key={item.value} value={item.value} className="font-bold uppercase text-[11px] hover:bg-[#24334a]">{item.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5 w-full">
              <label className="text-[10px] font-black text-slate-300 uppercase ml-1">Día</label>
              <Select onValueChange={setDia} value={dia}>
                <SelectTrigger className="w-full bg-[#0b0f19] border border-[#243049] text-xs font-semibold text-white shadow-sm h-9 rounded-md"><SelectValue placeholder="Seleccione..." /></SelectTrigger>
                <SelectContent className="bg-[#151c2c] border border-[#243049] text-white">
                  {dias.map((item) => (
                    <SelectItem key={item} value={item} className="font-bold uppercase text-[11px] hover:bg-[#24334a]">{item}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      </Card>

      {/* 2. BOTONES DE ACCIÓN (ARRIBA): Botones grandes, estilizados y con gradientes */}
      <section className="bg-[#151c2c] border border-[#243049] rounded-xl p-5 shadow-lg flex flex-col gap-4">
        <h3 className="text-xs font-bold uppercase tracking-widest text-[#00e5ff] flex items-center gap-1.5">
          <LogIn size={14} /> Panel de Acciones de Jornada
        </h3>
        
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
          
          {/* ENTRADA BUTTON */}
          <Button
            onClick={() => handleMarkAction("entrada")}
            disabled={shiftState !== "NOT_STARTED"}
            className={`h-14 font-black uppercase text-[10px] tracking-wider rounded-xl shadow-md transition-all duration-300 hover:scale-105 cursor-pointer flex flex-col justify-center items-center gap-1 ${
              shiftState === "NOT_STARTED"
                ? "bg-gradient-to-br from-emerald-500 to-teal-700 hover:from-emerald-400 hover:to-teal-600 text-white shadow-emerald-950/20"
                : "bg-[#1f293d] border border-[#2e3f58] text-slate-500 cursor-not-allowed"
            }`}
          >
            <span>ENTRADA</span>
            {shiftState !== "NOT_STARTED" && <span className="text-[8px] font-medium opacity-65">Marcado ✓</span>}
          </Button>

          {/* SALIDA BUTTON */}
          <Button
            onClick={() => handleMarkAction("salida")}
            disabled={shiftState !== "WORKING"}
            className={`h-14 font-black uppercase text-[10px] tracking-wider rounded-xl shadow-md transition-all duration-300 hover:scale-105 cursor-pointer flex flex-col justify-center items-center gap-1 ${
              shiftState === "WORKING"
                ? "bg-gradient-to-br from-rose-500 to-red-700 hover:from-rose-400 hover:to-red-600 text-white shadow-rose-950/20"
                : "bg-[#1f293d] border border-[#2e3f58] text-slate-500 cursor-not-allowed"
            }`}
          >
            <span>SALIDA</span>
            {shiftState === "ENDED" && <span className="text-[8px] font-medium opacity-65">Marcado ✓</span>}
          </Button>

          {/* BAÑO BUTTON */}
          <Button
            onClick={() => handleMarkAction(shiftState === "BATH" ? "baño_fin" : "baño_start")}
            disabled={shiftState !== "WORKING" && shiftState !== "BATH"}
            className={`h-14 font-black uppercase text-[10px] tracking-wider rounded-xl shadow-md transition-all duration-300 hover:scale-105 cursor-pointer flex flex-col justify-center items-center gap-1 ${
              shiftState === "WORKING"
                ? "bg-gradient-to-br from-purple-500 to-indigo-700 hover:from-purple-400 hover:to-indigo-600 text-white"
                : shiftState === "BATH"
                ? "bg-gradient-to-br from-green-500 to-emerald-600 hover:from-green-400 hover:to-emerald-500 text-white animate-pulse"
                : "bg-[#1f293d] border border-[#2e3f58] text-slate-500 cursor-not-allowed"
            }`}
          >
            <span>{shiftState === "BATH" ? "RETORNO BAÑO" : "IR AL BAÑO"}</span>
            {shiftState === "BATH" && <span className="text-[8px] font-mono tracking-widest text-emerald-200">Corriendo...</span>}
          </Button>

          {/* BREAK (RECESO) BUTTON */}
          <Button
            onClick={() => handleMarkAction(shiftState === "BREAK" ? "break_fin" : "break_start")}
            disabled={shiftState !== "WORKING" && shiftState !== "BREAK"}
            className={`h-14 font-black uppercase text-[10px] tracking-wider rounded-xl shadow-md transition-all duration-300 hover:scale-105 cursor-pointer flex flex-col justify-center items-center gap-1 ${
              shiftState === "WORKING"
                ? "bg-gradient-to-br from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-white"
                : shiftState === "BREAK"
                ? "bg-gradient-to-br from-green-500 to-emerald-600 hover:from-green-400 hover:to-emerald-500 text-white animate-pulse"
                : "bg-[#1f293d] border border-[#2e3f58] text-slate-500 cursor-not-allowed"
            }`}
          >
            <span>{shiftState === "BREAK" ? "FIN BREAK" : "INICIAR BREAK"}</span>
            {shiftState === "BREAK" && <span className="text-[8px] font-mono tracking-widest text-emerald-200">Corriendo...</span>}
          </Button>

          {/* ALMUERZO BUTTON */}
          <Button
            onClick={() => handleMarkAction(shiftState === "LUNCH" ? "almuerzo_fin" : "almuerzo_start")}
            disabled={shiftState !== "WORKING" && shiftState !== "LUNCH"}
            className={`h-14 font-black uppercase text-[10px] tracking-wider rounded-xl shadow-md transition-all duration-300 hover:scale-105 cursor-pointer flex flex-col justify-center items-center gap-1 ${
              shiftState === "WORKING"
                ? "bg-gradient-to-br from-cyan-500 to-sky-700 hover:from-cyan-400 hover:to-sky-600 text-white"
                : shiftState === "LUNCH"
                ? "bg-gradient-to-br from-green-500 to-emerald-600 hover:from-green-400 hover:to-emerald-500 text-white animate-pulse"
                : "bg-[#1f293d] border border-[#2e3f58] text-slate-500 cursor-not-allowed"
            }`}
          >
            <span>{shiftState === "LUNCH" ? "FIN ALMUERZO" : "INICIAR ALMUERZO"}</span>
            {shiftState === "LUNCH" && <span className="text-[8px] font-mono tracking-widest text-emerald-200">Corriendo...</span>}
          </Button>

          {/* DOCUMENTOS LINK */}
          <Link href="/documentos" className="block w-full">
            <Button
              className="h-14 w-full font-black uppercase text-[10px] tracking-wider rounded-xl shadow-md bg-gradient-to-br from-blue-600 to-indigo-800 hover:from-blue-500 hover:to-indigo-700 text-white transition-all duration-300 hover:scale-105 flex flex-col justify-center items-center gap-1 cursor-pointer border border-[#2b3a58]"
            >
              <FileText size={14} />
              <span>DOCUMENTOS</span>
            </Button>
          </Link>

          {/* RECIBOS POR HONORARIOS LINK */}
          <Link href="/honorarios" className="block w-full">
            <Button
              className="h-14 w-full font-black uppercase text-[10px] tracking-wider rounded-xl shadow-md bg-gradient-to-br from-violet-600 to-fuchsia-800 hover:from-violet-500 hover:to-fuchsia-700 text-white transition-all duration-300 hover:scale-105 flex flex-col justify-center items-center gap-1 cursor-pointer border border-[#2b3a58]"
            >
              <Receipt size={14} />
              <span>REC. HONORARIOS</span>
            </Button>
          </Link>

        </div>
      </section>

      {/* 3. TABLA DE REGISTROS (CENTRO): Fila horizontal de timestamps */}
      <section className="bg-[#151c2c] border border-[#243049] rounded-xl p-5 shadow-lg">
        <h3 className="text-xs font-bold uppercase tracking-widest text-[#00e5ff] mb-4 flex items-center gap-1.5">
          <Clock size={14} /> Historial de Timestamps del Día de Hoy
        </h3>
        
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3">
          {[
            { label: "Entrada", time: empData.registeredTimes.entrada || "--:--", color: "border-emerald-500/30" },
            { label: "Break Inicio", time: empData.registeredTimes.breakInicio || "--:--", color: "border-amber-500/30" },
            { label: "Break Fin", time: empData.registeredTimes.breakFin || "--:--", color: "border-amber-500/30" },
            { label: "Almuerzo Inicio", time: empData.registeredTimes.almuerzoInicio || "--:--", color: "border-cyan-500/30" },
            { label: "Almuerzo Fin", time: empData.registeredTimes.almuerzoFin || "--:--", color: "border-cyan-500/30" },
            { label: "Baño Entrada", time: empData.registeredTimes.bañoInicio || "--:--", color: "border-purple-500/30" },
            { label: "Baño Retorno", time: empData.registeredTimes.bañoFin || "--:--", color: "border-purple-500/30" },
            { label: "Salida", time: empData.registeredTimes.salida || "--:--", color: "border-rose-500/30" }
          ].map((t, idx) => (
            <div key={idx} className={`bg-[#0b0f19] border-t-4 ${t.color} rounded-lg p-3 text-center shadow-inner flex flex-col justify-center`}>
              <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1.5">{t.label}</span>
              <span className="text-xs font-bold text-white font-mono">{t.time}</span>
            </div>
          ))}
        </div>
      </section>

      {/* PANEL GRID: IZQUIERDA (MÉTRICAS) VS DERECHA (CALENDARIO) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        
        {/* 4. PANEL IZQUIERDA (MÉTRICAS): Cards con iconos circulares */}
        <aside className="lg:col-span-5 flex flex-col gap-3">
          <div className="bg-[#151c2c] border border-[#243049] rounded-xl p-4 flex items-center justify-between shadow-md">
            <h3 className="text-xs font-bold uppercase tracking-widest text-[#00e5ff] flex items-center gap-1.5">
              <Award size={14} /> Métricas de Desempeño
            </h3>
            <span className="text-[10px] font-semibold text-slate-400 capitalize">Filtro: {timeFilter}</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 flex-1">
            {[
              { t: "Asistencias", i: <Users size={20} className="text-emerald-400" />, bg: "bg-emerald-500/10 border-emerald-500/20" },
              { t: "Puntualidad", i: <CheckCircle2 size={20} className="text-cyan-400" />, bg: "bg-cyan-500/10 border-cyan-500/20" },
              { t: "Tardanza", i: <Clock size={20} className="text-amber-400" />, bg: "bg-amber-500/10 border-amber-500/20" },
              { t: "Faltas", i: <XCircle size={20} className="text-rose-400" />, bg: "bg-rose-500/10 border-rose-500/20" },
              { t: "Tiempo Tardanza", i: <Clock size={20} className="text-indigo-400" />, bg: "bg-indigo-500/10 border-indigo-500/20", runs: shiftState === "BREAK" || shiftState === "LUNCH" },
              { t: "Exceso de Baño", i: <HelpCircle size={20} className="text-purple-400" />, bg: "bg-purple-500/10 border-purple-500/20", runs: shiftState === "BATH" }
            ].map((s, idx) => (
              <Card key={idx} className="border border-[#243049] shadow-md rounded-xl p-4 bg-[#151c2c] flex flex-col justify-between transition-all duration-300 hover:shadow-xl hover:scale-[1.02]">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3 block">{s.t}</span>
                <div className="flex items-center justify-between w-full">
                  <span className={`text-2xl xl:text-3xl font-black leading-none tracking-tighter tabular-nums ${
                    s.runs ? "text-emerald-400 font-mono animate-pulse" : "text-[#00e5ff]"
                  }`}>
                    {getMetricsValue(s.t)}
                  </span>
                  <div className={`p-2.5 rounded-full border ${s.bg} flex-shrink-0 shadow-inner`}>
                    {s.i}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </aside>

        {/* 5. PANEL DERECHA (CALENDARIO): Celdas de colores */}
        <main className="lg:col-span-7 bg-[#151c2c] border border-[#243049] rounded-xl shadow-xl overflow-hidden flex flex-col min-h-[450px]">
          
          {/* Calendar Header with tab filters */}
          <div className="p-4 border-b border-[#243049] flex flex-col gap-4 sm:flex-row justify-between items-start sm:items-center bg-[#151c2c]">
            <div className="space-y-1">
              <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#00e5ff]">Registro Mensual</p>
              <h2 className="text-lg font-black text-white">{monthLabel} {anio}</h2>
              <p className="text-xs text-slate-400">
                Visualizando registros de: <span className="font-bold text-slate-200">{selectedEmployee}</span>
              </p>
            </div>
            
            {/* Día, Semana, Año filters */}
            <Tabs value={timeFilter} onValueChange={setTimeFilter} className="h-9">
              <TabsList className="bg-[#0b0f19] border border-[#243049] h-9 p-1 rounded-lg">
                {[
                  { value: "dia", label: "Día" },
                  { value: "semana", label: "Semana" },
                  { value: "año", label: "Año" }
                ].map((tab) => (
                  <TabsTrigger key={tab.value} value={tab.value} className="h-7 px-4 text-[10px] sm:text-xs font-black data-[state=active]:bg-[#151c2c] dark:data-[state=active]:bg-[#151c2c] data-[state=active]:text-[#00e5ff] dark:data-[state=active]:text-[#00e5ff] cursor-pointer text-slate-400">{tab.label}</TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
          </div>

          {/* Week days labels */}
          <div className="grid grid-cols-7 bg-[#0b0f19]/70 border-b border-[#243049] uppercase shrink-0">
            {["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"].map((d) => (
              <div key={d} className="text-center py-2 text-[9px] font-black text-slate-400 tracking-widest">{d}</div>
            ))}
          </div>

          {/* Days Grid */}
          <div className="grid grid-cols-7 grid-rows-5 divide-x divide-y divide-[#243049]/50 bg-[#151c2c] flex-1">
            {Array.from({ length: 35 }).map((_, index) => {
              const dayNumber = index - firstWeekday + 1
              const esDiaValido = dayNumber > 0 && dayNumber <= daysInMonth
              const info = filteredCalendarData.find((d) => d.dia === dayNumber)
              const isSelectedDay = dia && String(dayNumber) === dia

              return (
                <div
                  key={index}
                  className={`p-3 md:p-4 transition-all relative flex flex-col justify-between group ${
                    esDiaValido ? "hover:bg-[#1a2336]" : "bg-transparent opacity-20"
                  } ${
                    isSelectedDay ? "ring-2 ring-[#00e5ff] rounded-lg shadow-lg z-10 bg-[#1a2336]" : ""
                  }`}
                >
                  <div className="flex justify-between items-start w-full leading-none">
                    <span className={`text-[10px] font-black ${
                      dayNumber === 22 && shiftState !== "NOT_STARTED"
                        ? "text-[#00e5ff] underline decoration-[#00e5ff] decoration-2"
                        : "text-slate-400"
                    }`}>
                      {esDiaValido ? dayNumber : ""}
                    </span>
                    {esDiaValido && (
                      <button className="opacity-0 group-hover:opacity-100 transition-opacity text-slate-400 hover:text-[#00e5ff] cursor-pointer">
                        <Pencil size={11} />
                      </button>
                    )}
                  </div>

                  <div className="w-full flex flex-col justify-center mt-3 flex-1">
                    {info ? (
                      <div className={`text-[8px] sm:text-[9px] font-black rounded-lg text-center py-1.5 mx-auto w-[95%] max-w-[120px] uppercase tracking-widest shadow-md border ${
                        info.tipo === "asistencia"
                          ? "bg-emerald-950/60 text-emerald-400 border-emerald-500/30"
                          : info.tipo === "tardanza"
                          ? "bg-amber-950/60 text-amber-400 border-amber-500/30"
                          : "bg-rose-950/60 text-rose-400 border-rose-500/30"
                      }`}
                      >
                        {info.valor}
                      </div>
                    ) : esDiaValido ? (
                      <span className="text-[8px] font-black text-slate-500 uppercase tracking-wider text-center block">Libre</span>
                    ) : null}
                  </div>
                </div>
              )
            })}
          </div>
        </main>

      </div>
    </div>
  )
}

// Inline custom Pencil icon for day editing (matching original code styles)
function Pencil({ size }: { size: number }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
    </svg>
  )
}
