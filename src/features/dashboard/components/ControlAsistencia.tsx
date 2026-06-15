"use client"
import * as React from "react"
import { useState, useEffect, useMemo } from "react"
import { useClock } from "@/features/dashboard/hooks/useClock"
import { 
  Users, Clock, XCircle, FileText, Receipt, Award, Lock, LogIn,  
  CheckCircle2, UserCheck, HelpCircle, 
  LogOut, Coffee, Utensils, Smile, Trash2, Plus, Download, Send, UploadCloud
} from "lucide-react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Separator } from "@/components/ui/separator"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogClose } from "@/components/ui/dialog"
import { BanosModal } from "@/features/banos/components/BanosModal"
import { useBanoTimer } from "@/features/banos/hooks/useBanoTimer"
import { banosMock } from "@/mocks/banos.mock"
import type { Bano } from "@/types/bano.types"

import { dashboardService } from "../services/dashboardService"
import { EmployeeData, DocumentInfo, ReceiptInfo } from "@/types/dashboard.types"
import { TIPOS_EMPLEADO, CARGOS, AREAS, MESES, ANIOS, DIAS } from "../constants/dashboard.constants"

const getDaysInMonth = (year: number, month: number) => new Date(year, month, 0).getDate()

export function ControlAsistencia() {
  const { currentTime } = useClock()
  const [tipoEmpleado, setTipoEmpleado] = useState("")
  const [cargo, setCargo] = useState("")
  const [area, setArea] = useState("")
  const [anio, setAnio] = useState("2025")
  const [mes, setMes] = useState("10")
  const [dia, setDia] = useState("")

  // Master unified role & selection states
  const [userRole, setUserRole] = useState<string>("empleado")
  const [selectedEmployee, setSelectedEmployee] = useState<string>("Keneth David")
  const [employeeDb, setEmployeeDb] = useState<Record<string, EmployeeData>>({})
  const [timeFilter, setTimeFilter] = useState("semana")

  const { isInBano, activeBano, duracion, formatDuracion, startBanoUsage, endBanoUsage, getAllRecords } = useBanoTimer()
  const [banosModalOpen, setBanosModalOpen] = useState(false)
  const [banos, setBanos] = useState<Bano[]>(banosMock)

  // Modals visibility states
  const [showDocsModal, setShowDocsModal] = useState(false)
  const [showReceiptsModal, setShowReceiptsModal] = useState(false)

  const [documentsList, setDocumentsList] = useState<DocumentInfo[]>([])
  const [receiptsList, setReceiptsList] = useState<ReceiptInfo[]>([])

  // Previous month toggle
  const [viewingPrevMonth, setViewingPrevMonth] = useState(false)

  // Day detail modal
  const [selectedDayInfo, setSelectedDayInfo] = useState<{ day: number; mes: string; anio: string } | null>(null)

  // Document upload form state
  const [newDocName, setNewDocName] = useState("")
  const [newDocCategory, setNewDocCategory] = useState("Otros")

  // Receipt submission form state
  const [receiptMonth, setReceiptMonth] = useState("10")
  const [receiptNumber, setReceiptNumber] = useState("")
  const [receiptAmount, setReceiptAmount] = useState("")

  // Load user role and state map from localStorage on mount (SSR safe)
  useEffect(() => {
    if (typeof window !== "undefined") {
      const role = localStorage.getItem("userRole") || "empleado"
      setUserRole(role)

      // Load documents
      const initialDocs = dashboardService.getInitialDocuments()
      const savedDocs = localStorage.getItem("majo_documents")
      if (savedDocs) {
        try { setDocumentsList(JSON.parse(savedDocs)) } catch(e) { console.error(e) }
      } else {
        setDocumentsList(initialDocs)
        localStorage.setItem("majo_documents", JSON.stringify(initialDocs))
      }

      // Load receipts
      const initialReceipts = dashboardService.getInitialReceipts()
      const savedReceipts = localStorage.getItem("majo_receipts")
      if (savedReceipts) {
        try { setReceiptsList(JSON.parse(savedReceipts)) } catch(e) { console.error(e) }
      } else {
        setReceiptsList(initialReceipts)
        localStorage.setItem("majo_receipts", JSON.stringify(initialReceipts))
      }

      // Load Employee DB
      const initialDb = dashboardService.getInitialEmployeeDb()
      const savedDb = localStorage.getItem("majo_attendance_db")
      if (savedDb) {
        try {
          const parsed = JSON.parse(savedDb)
          const now = Date.now()
          const updated: Record<string, EmployeeData> = { ...parsed }

          // Sync running wall-clock stopwatch times when returning
          Object.keys(updated).forEach((emp) => {
            const data = updated[emp]
            const isActiveShift = ["WORKING", "BREAK", "LUNCH", "BATH"].includes(data.shiftState)
            if (isActiveShift) {
              const startTime = data.shiftState === "WORKING" ? data.workingStartTime 
                              : (data.shiftState === "BATH" ? data.bathStartTime : data.breakStartTime)
              if (startTime) {
                const elapsed = Math.floor((now - startTime) / 1000)
                if (data.shiftState === "WORKING") {
                  data.workingSeconds = (data.workingSeconds || 0) + elapsed
                  data.workingStartTime = now
                } else if (data.shiftState === "BREAK") {
                  data.breakSeconds = (data.breakSeconds || 0) + elapsed
                  data.breakLunchSeconds = (data.breakLunchSeconds || 0) + elapsed
                  data.breakStartTime = now
                } else if (data.shiftState === "LUNCH") {
                  data.lunchSeconds = (data.lunchSeconds || 0) + elapsed
                  data.breakLunchSeconds = (data.breakLunchSeconds || 0) + elapsed
                  data.breakStartTime = now
                } else if (data.shiftState === "BATH") {
                  data.bathSeconds = (data.bathSeconds || 0) + elapsed
                  data.bathStartTime = now
                }

                // Auto-calculate and sync overtime if it was after 3 PM (15:00)
                const threePMToday = new Date()
                threePMToday.setHours(15, 0, 0, 0)
                const threePMTime = threePMToday.getTime()
                if (now > threePMTime) {
                  const startLimit = Math.max(startTime, threePMTime)
                  const elapsedOvertime = Math.max(0, Math.floor((now - startLimit) / 1000))
                  data.overtimeSeconds = (data.overtimeSeconds || 0) + elapsedOvertime
                }
              }
            }
          })
          setEmployeeDb(updated)
        } catch (e) {
          console.error("Failed to parse attendance DB from localStorage", e)
          setEmployeeDb(initialDb)
        }
      } else {
        setEmployeeDb(initialDb)
      }
    }
  }, [])

  // Auto-restrict employee selection to self
  useEffect(() => {
    if (userRole === "empleado") {
      setSelectedEmployee("Keneth David")
    } else if (userRole === "supervisor") {
      setSelectedEmployee("Ana Torres")
    }
  }, [userRole])

  // Dynamic global stopwatch interval: ticks for all employees actively in an incremental state
  useEffect(() => {
    const timer = setInterval(() => {
      setEmployeeDb((prev) => {
        let changed = false
        const updated = { ...prev }
        Object.keys(updated).forEach((empName) => {
          const data = updated[empName]
          const nowTime = new Date()
          const isPastThreePM = nowTime.getHours() >= 15

          // Auto-calculate overtime after 3 PM if in active shift
          const isActiveShift = ["WORKING", "BREAK", "LUNCH", "BATH"].includes(data.shiftState)
          if (isActiveShift && isPastThreePM) {
            data.overtimeSeconds = (data.overtimeSeconds || 0) + 1
            changed = true
          }

          if (data.shiftState === "WORKING") {
            data.workingSeconds = (data.workingSeconds || 0) + 1
            changed = true
          } else if (data.shiftState === "BREAK") {
            data.breakSeconds = (data.breakSeconds || 0) + 1
            data.breakLunchSeconds = (data.breakLunchSeconds || 0) + 1
            changed = true
          } else if (data.shiftState === "LUNCH") {
            data.lunchSeconds = (data.lunchSeconds || 0) + 1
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
  const empData = employeeDb[selectedEmployee] || dashboardService.getInitialEmployeeDb()["Keneth David"]
  const shiftState = empData?.shiftState || "NOT_STARTED"

  const formattedTime = currentTime.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: true })
  const formattedDate = currentTime.toLocaleDateString("es-PE", { weekday: "long", day: "numeric", month: "long", year: "numeric" })

  // Compute the displayed month (current or previous)
  const displayedMes = useMemo(() => {
    if (!viewingPrevMonth) return mes
    const prev = Number(mes) - 1
    return prev < 1 ? "12" : String(prev)
  }, [mes, viewingPrevMonth])

  const displayedAnio = useMemo(() => {
    if (!viewingPrevMonth) return anio
    return Number(mes) - 1 < 1 ? String(Number(anio) - 1) : anio
  }, [mes, anio, viewingPrevMonth])

  const monthLabel = MESES.find((item) => item.value === displayedMes)?.label ?? "Octubre"
  const daysInMonth = getDaysInMonth(Number(displayedAnio), Number(displayedMes))
  const firstWeekday = new Date(Number(displayedAnio), Number(displayedMes) - 1, 1).getDay()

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
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return (empData?.calendar || []).filter((item: any) => {
      if (item.mes !== displayedMes || item.anio !== displayedAnio) return false
      if (timeFilter === "dia") {
        const targetDay = dia ? Number(dia) : 22
        return item.dia === targetDay
      } else if (timeFilter === "semana") {
        const targetDay = dia ? Number(dia) : 22
        return Math.abs(item.dia - targetDay) <= 3
      }
      return true
    })
  }, [displayedMes, displayedAnio, dia, timeFilter, empData])

  // Helper to save database changes
  const saveEmployeeFields = (fields: Partial<EmployeeData>) => {
    setEmployeeDb((prev) => {
      const updated = {
        ...prev,
        [selectedEmployee]: {
          ...(prev[selectedEmployee] || dashboardService.getInitialEmployeeDb()["Keneth David"]),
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
    
    let newState = shiftState
    const newReg = { ...(empData?.registeredTimes || {}) }
    const newCalendar = [...(empData?.calendar || [])]

    if (action === "entrada") {
      newState = "WORKING"
      newReg.entrada = timeString
      // Reset daily shift values on re-entry (allows multiple shifts/testing without permanent locks)
      newReg.salida = "--:--"
      newReg.breakInicio = "--:--"
      newReg.breakFin = "--:--"
      newReg.almuerzoInicio = "--:--"
      newReg.almuerzoFin = "--:--"
      newReg.bañoInicio = "--:--"
      newReg.bañoFin = "--:--"
      
      empData.workingSeconds = 0
      empData.breakSeconds = 0
      empData.lunchSeconds = 0
      empData.bathSeconds = 0
      empData.overtimeSeconds = 0
      empData.breakLunchSeconds = 0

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
    } else if (action === "break_fin") {
      newState = "WORKING"
      newReg.breakFin = timeString
    } else if (action === "almuerzo_start") {
      newState = "LUNCH"
      newReg.almuerzoInicio = timeString
    } else if (action === "almuerzo_fin") {
      newState = "WORKING"
      newReg.almuerzoFin = timeString
    } else if (action === "baño_start") {
      newState = "BATH"
      newReg.bañoInicio = timeString
    } else if (action === "baño_fin") {
      newState = "WORKING"
      newReg.bañoFin = timeString
    }

    const workingStartTimeVal =
      action === "entrada" || action === "break_fin" || action === "almuerzo_fin" || action === "baño_fin"
        ? Date.now()
        : action === "break_start" || action === "almuerzo_start" || action === "baño_start" || action === "salida"
        ? 0
        : empData.workingStartTime;

    const breakStartTimeVal =
      action === "break_start" || action === "almuerzo_start"
        ? Date.now()
        : action === "break_fin" || action === "almuerzo_fin"
        ? 0
        : empData.breakStartTime;

    const bathStartTimeVal =
      action === "baño_start"
        ? Date.now()
        : action === "baño_fin"
        ? 0
        : empData.bathStartTime;

    const overtimeStartTimeVal = 0;

    saveEmployeeFields({
      shiftState: newState,
      registeredTimes: newReg,
      calendar: newCalendar,
      breakStartTime: breakStartTimeVal,
      bathStartTime: bathStartTimeVal,
      workingStartTime: workingStartTimeVal,
      overtimeStartTime: overtimeStartTimeVal,
      workingSeconds: action === "entrada" ? 0 : empData.workingSeconds,
      breakSeconds: action === "entrada" ? 0 : empData.breakSeconds,
      lunchSeconds: action === "entrada" ? 0 : empData.lunchSeconds,
      bathSeconds: action === "entrada" ? 0 : empData.bathSeconds,
      overtimeSeconds: action === "entrada" ? 0 : empData.overtimeSeconds,
      breakLunchSeconds: action === "entrada" ? 0 : empData.breakLunchSeconds
    })
  }

  const handleReturnBano = () => {
    if (!activeBano) return

    endBanoUsage()
    setBanos((prev) =>
      prev.map((item) =>
        item.id === activeBano.banoId
          ? { ...item, estado: "desocupado", usuarioActual: null }
          : item
      )
    )
    handleMarkAction("baño_fin")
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
    if (metricType === "Horas Laborales Mes") {
      return empData.metrics.horasLaboralesMes || "0 hrs"
    }
    if (metricType === "Horas Extras Mes") {
      return empData.metrics.horasExtrasMes || "0 hrs"
    }
    return ""
  }

  const handleClearFilters = () => {
    if (userRole !== "empleado") {
      setTipoEmpleado("")
      setCargo("")
      setArea("")
      setAnio("2025")
      setMes("10")
      setDia("")
    }
  }

  return (
    <div className="w-full min-h-[calc(100vh-1rem)] p-4 md:p-8 flex flex-col gap-6 font-inter bg-slate-50 text-slate-900 dark:bg-[#0b0f19] dark:text-white transition-colors duration-300">
      
      {/* 1. ENCABEZADO PREMIUM: Saludo, cargo, fecha y reloj AM/PM */}
      <header className="flex flex-wrap justify-between items-start gap-4 bg-white dark:bg-[#151c2c] border border-slate-200 dark:border-[#243049] rounded-xl p-5 shadow-lg">
        <div className="space-y-1">
          <p className="text-xs font-black text-sky-500 dark:text-[#00e5ff] tracking-widest uppercase">Módulo de Control de Asistencia</p>
          <h1 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white leading-none">
            ¡Hola, {selectedEmployee}!
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-bold mt-1">
            Cargo: <span className="text-sky-500 dark:text-[#00e5ff]">{empData.cargo}</span> · Área: <span className="text-sky-500 dark:text-[#00e5ff]">{empData.area}</span> · Fecha: <span className="text-slate-700 dark:text-slate-200">{formattedDate}</span>
          </p>
        </div>
        <div className="text-right flex flex-col items-end">
          <div className="bg-slate-100 dark:bg-[#0b0f19] border border-slate-200 dark:border-[#243049] rounded-lg px-4 py-2 flex items-center justify-center shadow-inner">
            <p className="text-3xl font-black text-sky-600 dark:text-[#00e5ff] leading-none tracking-wider tabular-nums font-mono">
              {formattedTime}
            </p>
          </div>
          <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 mt-1 uppercase tracking-widest">Hora Oficial de Servidor</span>
        </div>
      </header>

      {/* FILTROS DE BÚSQUEDA / SELECCIONADOR */}
      {userRole !== "empleado" && userRole !== "supervisor" && (
        <Card className="border border-slate-200 dark:border-[#243049] shadow-lg rounded-xl p-5 bg-white dark:bg-[#151c2c]">
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 dark:border-[#243049] pb-3">
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-[#00e5ff] animate-pulse" />
                <h3 className="text-xs font-bold text-slate-800 dark:text-white uppercase tracking-widest">Filtros de Búsqueda y Gestión</h3>
              </div>
              {userRole !== "empleado" && (
                <Button onClick={handleClearFilters} variant="outline" className="text-slate-700 dark:text-slate-300 font-black text-[10px] px-5 h-8 rounded-md border-slate-200 dark:border-[#243049] bg-slate-100 dark:bg-[#0b0f19] hover:bg-slate-200 dark:hover:bg-[#1e293b] shadow-sm uppercase cursor-pointer">
                  Restablecer Filtros
                </Button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-8 gap-3 mt-3">
            {/* Employee Lock Profile or active Search Combobox */}
            {userRole === "empleado" ? (
              <div className="col-span-1 md:col-span-3 lg:col-span-4 xl:col-span-5 flex items-center gap-3 bg-slate-100 dark:bg-[#0b0f19]/80 px-4 py-2 rounded-lg border border-slate-200 dark:border-[#243049] shadow-inner">
                <Lock size={14} className="text-sky-600 dark:text-[#00e5ff]" />
                <div>
                  <p className="text-[9px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest">PERFIL BLOQUEADO (EMPLEADO)</p>
                  <p className="text-xs font-bold text-slate-800 dark:text-white">Sesión activa como: {selectedEmployee}</p>
                </div>
              </div>
            ) : (
              <>
                <div className="space-y-1.5 w-full">
                  <label className="text-[10px] font-black text-slate-500 dark:text-slate-300 uppercase ml-1">Tipo Empleado</label>
                  <Select onValueChange={setTipoEmpleado} value={tipoEmpleado}>
                    <SelectTrigger className="w-full bg-slate-50 dark:bg-[#0b0f19] border border-slate-200 dark:border-[#243049] text-xs font-semibold text-slate-800 dark:text-white shadow-sm h-9 rounded-md"><SelectValue placeholder="Seleccione..." /></SelectTrigger>
                    <SelectContent className="bg-white dark:bg-[#151c2c] border border-slate-200 dark:border-[#243049] text-slate-800 dark:text-white">
                      {TIPOS_EMPLEADO.map((item) => (
                        <SelectItem key={item} value={item} className="font-bold uppercase text-[11px] hover:bg-slate-100 dark:hover:bg-[#24334a]">{item}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5 w-full">
                  <label className="text-[10px] font-black text-slate-500 dark:text-slate-300 uppercase ml-1">Cargo</label>
                  <Select onValueChange={setCargo} value={cargo}>
                    <SelectTrigger className="w-full bg-slate-50 dark:bg-[#0b0f19] border border-slate-200 dark:border-[#243049] text-xs font-semibold text-slate-800 dark:text-white shadow-sm h-9 rounded-md"><SelectValue placeholder="Seleccione..." /></SelectTrigger>
                    <SelectContent className="bg-white dark:bg-[#151c2c] border border-slate-200 dark:border-[#243049] text-slate-800 dark:text-white">
                      {CARGOS.map((item) => (
                        <SelectItem key={item} value={item} className="font-bold uppercase text-[11px] hover:bg-slate-100 dark:hover:bg-[#24334a]">{item}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5 w-full">
                  <label className="text-[10px] font-black text-slate-500 dark:text-slate-300 uppercase ml-1">Área</label>
                  <Select onValueChange={setArea} value={area}>
                    <SelectTrigger className="w-full bg-slate-50 dark:bg-[#0b0f19] border border-slate-200 dark:border-[#243049] text-xs font-semibold text-slate-800 dark:text-white shadow-sm h-9 rounded-md"><SelectValue placeholder="Seleccione..." /></SelectTrigger>
                    <SelectContent className="bg-white dark:bg-[#151c2c] border border-slate-200 dark:border-[#243049] text-slate-800 dark:text-white">
                      {AREAS.map((item) => (
                        <SelectItem key={item} value={item} className="font-bold uppercase text-[11px] hover:bg-slate-100 dark:hover:bg-[#24334a]">{item}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5 w-full md:col-span-2">
                  <label className="text-[10px] font-black text-slate-500 dark:text-slate-300 uppercase ml-1 flex items-center gap-1 text-sky-600 dark:text-[#00e5ff]">
                    <UserCheck size={12} /> Colaborador a Gestionar
                  </label>
                  <Select onValueChange={setSelectedEmployee} value={selectedEmployee}>
                    <SelectTrigger className="w-full bg-slate-50 dark:bg-[#0b0f19] border border-slate-200 dark:border-[#243049] text-xs font-bold text-slate-800 dark:text-white shadow-sm h-9 rounded-md"><SelectValue placeholder="Seleccione..." /></SelectTrigger>
                    <SelectContent className="bg-white dark:bg-[#151c2c] border border-slate-200 dark:border-[#243049] text-slate-800 dark:text-white">
                      {filteredEmployees.map((emp) => (
                        <SelectItem key={emp} value={emp} className="font-bold uppercase text-[11px] hover:bg-slate-100 dark:hover:bg-[#24334a]">
                          {emp} ({employeeDb[emp]?.cargo})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </>
            )}

            <div className="space-y-1.5 w-full">
              <label className="text-[10px] font-black text-slate-500 dark:text-slate-300 uppercase ml-1">Año</label>
              <Select onValueChange={setAnio} value={anio}>
                <SelectTrigger className="w-full bg-slate-50 dark:bg-[#0b0f19] border border-slate-200 dark:border-[#243049] text-xs font-semibold text-slate-800 dark:text-white shadow-sm h-9 rounded-md"><SelectValue placeholder="Seleccione..." /></SelectTrigger>
                <SelectContent className="bg-white dark:bg-[#151c2c] border border-slate-200 dark:border-[#243049] text-slate-800 dark:text-white">
                  {ANIOS.map((item) => (
                    <SelectItem key={item} value={item} className="font-bold uppercase text-[11px] hover:bg-slate-100 dark:hover:bg-[#24334a]">{item}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5 w-full">
              <label className="text-[10px] font-black text-slate-500 dark:text-slate-300 uppercase ml-1">Mes</label>
              <Select onValueChange={setMes} value={mes}>
                <SelectTrigger className="w-full bg-slate-50 dark:bg-[#0b0f19] border border-slate-200 dark:border-[#243049] text-xs font-semibold text-slate-800 dark:text-white shadow-sm h-9 rounded-md"><SelectValue placeholder="Seleccione..." /></SelectTrigger>
                <SelectContent className="bg-white dark:bg-[#151c2c] border border-slate-200 dark:border-[#243049] text-slate-800 dark:text-white">
                  {MESES.map((item) => (
                    <SelectItem key={item.value} value={item.value} className="font-bold uppercase text-[11px] hover:bg-slate-100 dark:hover:bg-[#24334a]">{item.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5 w-full">
              <label className="text-[10px] font-black text-slate-500 dark:text-slate-300 uppercase ml-1">Día</label>
              <Select onValueChange={setDia} value={dia}>
                <SelectTrigger className="w-full bg-slate-50 dark:bg-[#0b0f19] border border-slate-200 dark:border-[#243049] text-xs font-semibold text-slate-800 dark:text-white shadow-sm h-9 rounded-md"><SelectValue placeholder="Seleccione..." /></SelectTrigger>
                <SelectContent className="bg-white dark:bg-[#151c2c] border border-slate-200 dark:border-[#243049] text-slate-800 dark:text-white">
                  {DIAS.map((item) => (
                    <SelectItem key={item} value={item} className="font-bold uppercase text-[11px] hover:bg-slate-100 dark:hover:bg-[#24334a]">{item}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </Card>
      )}

      {/* 2. BOTONES DE ACCIÓN (ARRIBA): Botones grandes, estilizados y con gradientes */}
      <section className="bg-white dark:bg-[#151c2c] border border-slate-200 dark:border-[#243049] rounded-xl p-5 shadow-lg flex flex-col gap-4 text-slate-900 dark:text-white">
        <h3 className="text-xs font-bold uppercase tracking-widest text-sky-600 dark:text-[#00e5ff] flex items-center gap-1.5">
          <LogIn size={14} /> Panel de Acciones de Jornada
        </h3>
        
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
          
          {/* ENTRADA BUTTON */}
          <Button
            onClick={() => handleMarkAction("entrada")}
            disabled={shiftState !== "NOT_STARTED" && shiftState !== "ENDED"}
            className={`h-20 font-black uppercase text-[10px] tracking-wider rounded-xl shadow-md transition-all duration-300 hover:scale-105 cursor-pointer flex flex-col justify-center items-center gap-1.5 ${
              shiftState === "NOT_STARTED" || shiftState === "ENDED"
                ? "bg-gradient-to-br from-emerald-500 to-teal-700 hover:from-emerald-400 hover:to-teal-600 text-white shadow-emerald-950/20"
                : "bg-slate-100 dark:bg-[#1f293d] border border-slate-200 dark:border-[#2e3f58] text-slate-400 dark:text-slate-500 cursor-not-allowed"
            }`}
          >
            <LogIn size={22} className={shiftState === "NOT_STARTED" || shiftState === "ENDED" ? "text-white" : "text-slate-300 dark:text-slate-600"} />
            <span>ENTRADA</span>
            {shiftState !== "NOT_STARTED" && shiftState !== "ENDED" && <span className="text-[8px] font-medium opacity-65">Marcado ✓</span>}
          </Button>

          {/* SALIDA BUTTON */}
          <Button
            onClick={() => handleMarkAction("salida")}
            disabled={!["WORKING", "BREAK", "LUNCH", "BATH"].includes(shiftState)}
            className={`h-20 font-black uppercase text-[10px] tracking-wider rounded-xl shadow-md transition-all duration-300 hover:scale-105 cursor-pointer flex flex-col justify-center items-center gap-1.5 ${
              ["WORKING", "BREAK", "LUNCH", "BATH"].includes(shiftState)
                ? "bg-gradient-to-br from-rose-500 to-red-700 hover:from-rose-400 hover:to-red-600 text-white shadow-rose-950/20"
                : "bg-slate-100 dark:bg-[#1f293d] border border-slate-200 dark:border-[#2e3f58] text-slate-400 dark:text-slate-500 cursor-not-allowed"
            }`}
          >
            <LogOut size={22} className={["WORKING", "BREAK", "LUNCH", "BATH"].includes(shiftState) ? "text-white" : "text-slate-300 dark:text-slate-600"} />
            <span>SALIDA</span>
            {shiftState === "ENDED" && <span className="text-[8px] font-medium opacity-65">Marcado ✓</span>}
          </Button>

          {/* BAÑO BUTTON */}
          <Button
            onClick={() => shiftState === "BATH" ? handleReturnBano() : setBanosModalOpen(true)}
            disabled={shiftState !== "WORKING" && shiftState !== "BATH"}
            className={`h-20 font-black uppercase text-[10px] tracking-wider rounded-xl shadow-md transition-all duration-300 hover:scale-105 cursor-pointer flex flex-col justify-center items-center gap-1.5 ${
              shiftState === "WORKING"
                ? "bg-gradient-to-br from-purple-500 to-indigo-700 hover:from-purple-400 hover:to-indigo-600 text-white"
                : shiftState === "BATH"
                ? "bg-gradient-to-br from-green-500 to-emerald-600 hover:from-green-400 hover:to-emerald-500 text-white animate-pulse"
                : "bg-slate-100 dark:bg-[#1f293d] border border-slate-200 dark:border-[#2e3f58] text-slate-400 dark:text-slate-500 cursor-not-allowed"
            }`}
          >
            <Smile size={22} className={shiftState === "WORKING" || shiftState === "BATH" ? "text-white" : "text-slate-300 dark:text-slate-600"} />
            <span>{shiftState === "BATH" ? "RETORNO BAÑO" : "IR AL BAÑO"}</span>
            {shiftState === "BATH" && <span className="text-[8px] font-mono tracking-widest text-emerald-200">Corriendo...</span>}
          </Button>

          {/* BREAK (RECESO) BUTTON */}
          <Button
            onClick={() => handleMarkAction(shiftState === "BREAK" ? "break_fin" : "break_start")}
            disabled={shiftState !== "WORKING" && shiftState !== "BREAK"}
            className={`h-20 font-black uppercase text-[10px] tracking-wider rounded-xl shadow-md transition-all duration-300 hover:scale-105 cursor-pointer flex flex-col justify-center items-center gap-1.5 ${
              shiftState === "WORKING"
                ? "bg-gradient-to-br from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-white"
                : shiftState === "BREAK"
                ? "bg-gradient-to-br from-green-500 to-emerald-600 hover:from-green-400 hover:to-emerald-500 text-white animate-pulse"
                : "bg-slate-100 dark:bg-[#1f293d] border border-slate-200 dark:border-[#2e3f58] text-slate-400 dark:text-slate-500 cursor-not-allowed"
            }`}
          >
            <Coffee size={22} className={shiftState === "WORKING" || shiftState === "BREAK" ? "text-white" : "text-slate-300 dark:text-slate-600"} />
            <span>{shiftState === "BREAK" ? "FIN BREAK" : "INICIAR BREAK"}</span>
            {shiftState === "BREAK" && <span className="text-[8px] font-mono tracking-widest text-emerald-200">Corriendo...</span>}
          </Button>

          {/* ALMUERZO BUTTON */}
          <Button
            onClick={() => handleMarkAction(shiftState === "LUNCH" ? "almuerzo_fin" : "almuerzo_start")}
            disabled={shiftState !== "WORKING" && shiftState !== "LUNCH"}
            className={`h-20 font-black uppercase text-[10px] tracking-wider rounded-xl shadow-md transition-all duration-300 hover:scale-105 cursor-pointer flex flex-col justify-center items-center gap-1.5 ${
              shiftState === "WORKING"
                ? "bg-gradient-to-br from-cyan-500 to-sky-700 hover:from-cyan-400 hover:to-sky-600 text-white"
                : shiftState === "LUNCH"
                ? "bg-gradient-to-br from-green-500 to-emerald-600 hover:from-green-400 hover:to-emerald-500 text-white animate-pulse"
                : "bg-slate-100 dark:bg-[#1f293d] border border-slate-200 dark:border-[#2e3f58] text-slate-400 dark:text-slate-500 cursor-not-allowed"
            }`}
          >
            <Utensils size={22} className={shiftState === "WORKING" || shiftState === "LUNCH" ? "text-white" : "text-slate-300 dark:text-slate-600"} />
            <span>{shiftState === "LUNCH" ? "FIN ALMUERZO" : "INICIAR ALMUERZO"}</span>
            {shiftState === "LUNCH" && <span className="text-[8px] font-mono tracking-widest text-emerald-200">Corriendo...</span>}
          </Button>

          {/* DOCUMENTOS BUTTON */}
          <Button
            onClick={() => setShowDocsModal(true)}
            className="h-20 w-full font-black uppercase text-[10px] tracking-wider rounded-xl shadow-md bg-gradient-to-br from-blue-600 to-indigo-800 hover:from-blue-500 hover:to-indigo-700 text-white transition-all duration-300 hover:scale-105 flex flex-col justify-center items-center gap-1.5 cursor-pointer border border-blue-500/20"
          >
            <FileText size={22} className="text-white" />
            <span>DOCUMENTOS</span>
          </Button>

          {/* RECIBOS POR HONORARIOS BUTTON */}
          <Button
            onClick={() => setShowReceiptsModal(true)}
            className="h-20 w-full font-black uppercase text-[10px] tracking-wider rounded-xl shadow-md bg-gradient-to-br from-violet-600 to-fuchsia-800 hover:from-violet-500 hover:to-fuchsia-700 text-white transition-all duration-300 hover:scale-105 flex flex-col justify-center items-center gap-1.5 cursor-pointer border border-violet-500/20"
          >
            <Receipt size={22} className="text-white" />
            <span>REC. HONORARIOS</span>
          </Button>

        </div>
      </section>

      {/* 3. TABLA DE REGISTROS (CENTRO): Fila horizontal de timestamps */}
      <section className="bg-white dark:bg-[#151c2c] border border-slate-200 dark:border-[#243049] rounded-xl p-5 shadow-lg text-slate-900 dark:text-white">
        <h3 className="text-xs font-bold uppercase tracking-widest text-sky-600 dark:text-[#00e5ff] mb-4 flex items-center gap-1.5">
          <Clock size={14} /> Historial de Timestamps del Día de Hoy
        </h3>
        
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
          {[
            { label: "Entrada", value: empData.registeredTimes.entrada || "--:--", color: "border-emerald-500/30", isActive: false },
            { label: "Break", value: formatTimeHMS(empData.breakSeconds || 0), color: "border-amber-500/30", isActive: shiftState === "BREAK" },
            { label: "Almuerzo", value: formatTimeHMS(empData.lunchSeconds || 0), color: "border-cyan-500/30", isActive: shiftState === "LUNCH" },
            { label: "Baño", value: formatTimeHMS(empData.bathSeconds || 0), color: "border-purple-500/30", isActive: shiftState === "BATH" },
            { label: "Horas Laborales", value: formatTimeHMS(empData.workingSeconds || 0), color: "border-sky-500/30", isActive: shiftState === "WORKING" },
            { label: "Horas Extras", value: formatTimeHMS(empData.overtimeSeconds || 0), color: "border-indigo-500/30", isActive: ["WORKING", "BREAK", "LUNCH", "BATH"].includes(shiftState) && currentTime.getHours() >= 15 },
            { label: "Salida", value: empData.registeredTimes.salida || "--:--", color: "border-rose-500/30", isActive: false }
          ].map((t, idx) => (
            <div key={idx} className={`bg-slate-50 dark:bg-[#0b0f19] border-t-4 ${t.color} rounded-lg p-3 text-center shadow-inner flex flex-col justify-center relative`}>
              <span className="text-[9px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest leading-none mb-1.5 flex items-center justify-center gap-1">
                {t.label}
                {t.isActive && <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />}
              </span>
              <span className={`text-xs font-bold font-mono ${t.isActive ? "text-emerald-500 dark:text-emerald-400 font-bold" : "text-slate-800 dark:text-white"}`}>
                {t.value}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* PANEL GRID: IZQUIERDA (MÉTRICAS) VS DERECHA (CALENDARIO) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch text-slate-900 dark:text-white">
        
        {/* 4. PANEL IZQUIERDA (MÉTRICAS): Cards con iconos circulares */}
        <aside className="lg:col-span-5 flex flex-col gap-3">
          <div className="bg-white dark:bg-[#151c2c] border border-slate-200 dark:border-[#243049] rounded-xl p-4 flex items-center justify-between shadow-md">
            <h3 className="text-xs font-bold uppercase tracking-widest text-sky-600 dark:text-[#00e5ff] flex items-center gap-1.5">
              <Award size={14} /> Métricas de Desempeño
            </h3>
            <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 capitalize">Filtro: {timeFilter}</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 flex-1">
            {[
              { t: "Asistencias", i: <Users size={20} className="text-emerald-500 dark:text-emerald-400" />, bg: "bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/20" },
              { t: "Puntualidad", i: <CheckCircle2 size={20} className="text-cyan-600 dark:text-cyan-400" />, bg: "bg-cyan-50 dark:bg-cyan-500/10 border-cyan-200 dark:border-cyan-500/20" },
              { t: "Tardanza", i: <Clock size={20} className="text-amber-600 dark:text-amber-400" />, bg: "bg-amber-50 dark:bg-amber-500/10 border-amber-200 dark:border-amber-500/20" },
              { t: "Faltas", i: <XCircle size={20} className="text-rose-600 dark:text-rose-400" />, bg: "bg-rose-50 dark:bg-rose-500/10 border-rose-200 dark:border-rose-500/20" },
              { t: "Tiempo Tardanza", i: <Clock size={20} className="text-[#4f46e5] dark:text-[#818cf8]" />, bg: "bg-indigo-50 dark:bg-indigo-500/10 border-indigo-200 dark:border-indigo-500/20", runs: shiftState === "BREAK" || shiftState === "LUNCH" },
              { t: "Exceso de Baño", i: <HelpCircle size={20} className="text-purple-600 dark:text-purple-400" />, bg: "bg-purple-50 dark:bg-purple-500/10 border-purple-200 dark:border-purple-500/20", runs: shiftState === "BATH" },
              ...(userRole === "empleado" ? [
                { t: "Horas Laborales Mes", i: <Clock size={20} className="text-sky-600 dark:text-sky-400" />, bg: "bg-sky-50 dark:bg-sky-500/10 border-sky-200 dark:border-sky-500/20" },
                { t: "Horas Extras Mes", i: <Clock size={20} className="text-violet-600 dark:text-violet-400" />, bg: "bg-violet-50 dark:bg-violet-500/10 border-violet-200 dark:border-violet-500/20" }
              ] : [])
            ].map((s, idx) => (
              <Card key={idx} className="border border-slate-200 dark:border-[#243049] shadow-md rounded-xl p-4 bg-white dark:bg-[#151c2c] flex flex-col justify-between transition-all duration-300 hover:shadow-xl hover:scale-[1.02]">
                <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-3 block">{s.t}</span>
                <div className="flex items-center justify-between w-full">
                  <span className={`text-2xl xl:text-3xl font-black leading-none tracking-tighter tabular-nums ${
                    s.runs ? "text-emerald-500 dark:text-emerald-400 font-mono animate-pulse" : "text-sky-600 dark:text-[#00e5ff]"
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
        <main className="lg:col-span-7 bg-white dark:bg-[#151c2c] border border-slate-200 dark:border-[#243049] rounded-xl shadow-xl overflow-hidden flex flex-col min-h-[450px]">
          
          {/* Calendar Header with tab filters */}
          <div className="p-4 border-b border-slate-200 dark:border-[#243049] flex flex-col gap-4 sm:flex-row justify-between items-start sm:items-center bg-white dark:bg-[#151c2c]">
            <div className="space-y-1">
              <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-sky-600 dark:text-[#00e5ff]">Registro Mensual</p>
              <h2 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
                {monthLabel} {displayedAnio}
                {viewingPrevMonth && (
                  <span className="text-[9px] font-black uppercase tracking-widest bg-amber-100 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-700/40 px-2 py-0.5 rounded-full">
                    Mes anterior
                  </span>
                )}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Visualizando registros de: <span className="font-bold text-slate-700 dark:text-slate-200">{selectedEmployee}</span>
              </p>
            </div>
            
            <div className="flex items-center gap-3">
              {/* Botón mes anterior */}
              <button
                onClick={() => setViewingPrevMonth((v) => !v)}
                className={`flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider px-3 h-9 rounded-lg border transition-all cursor-pointer ${
                  viewingPrevMonth
                    ? "bg-amber-500 dark:bg-amber-600 text-white border-amber-600 dark:border-amber-500 shadow-md"
                    : "bg-white dark:bg-[#0b0f19] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-[#243049] hover:bg-slate-100 dark:hover:bg-[#1a2336]"
                }`}
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M15 18l-6-6 6-6"/>
                </svg>
                {viewingPrevMonth ? "Volver al mes actual" : "Mes anterior"}
              </button>

              {/* Día, Semana, Año filters Eliminado 
              <Tabs value={timeFilter} onValueChange={setTimeFilter} className="h-9">
                <TabsList className="bg-slate-100 dark:bg-[#0b0f19] border border-slate-200 dark:border-[#243049] h-9 p-1 rounded-lg">
                  {[
                    { value: "dia", label: "Día" },
                    { value: "semana", label: "Semana" },
                    { value: "año", label: "Año" }
                  ].map((tab) => (
                    <TabsTrigger key={tab.value} value={tab.value} className="h-7 px-4 text-[10px] sm:text-xs font-black data-[state=active]:bg-white dark:data-[state=active]:bg-[#151c2c] data-[state=active]:text-sky-600 dark:data-[state=active]:text-[#00e5ff] cursor-pointer text-slate-400">{tab.label}</TabsTrigger>
                  ))}
                </TabsList>
              </Tabs>
              */}
            </div>
          </div>

          {/* Week days labels */}
          <div className="grid grid-cols-7 bg-slate-50 dark:bg-[#0b0f19]/70 border-b border-slate-200 dark:border-[#243049] uppercase shrink-0">
            {["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"].map((d) => (
              <div key={d} className="text-center py-2 text-[9px] font-black text-slate-500 dark:text-slate-400 tracking-widest">{d}</div>
            ))}
          </div>

          {/* Days Grid */}
          <div className="grid grid-cols-7 grid-rows-5 divide-x divide-y divide-slate-200 dark:divide-[#243049]/50 bg-white dark:bg-[#151c2c] flex-1">
            {Array.from({ length: 35 }).map((_, index) => {
              const dayNumber = index - firstWeekday + 1
              const esDiaValido = dayNumber > 0 && dayNumber <= daysInMonth
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              const info = filteredCalendarData.find((d: any) => d.dia === dayNumber)
              const isSelectedDay = dia && String(dayNumber) === dia

              return (
                <div
                  key={index}
                  onClick={() => {
                    if (esDiaValido) setSelectedDayInfo({ day: dayNumber, mes: displayedMes, anio: displayedAnio })
                  }}
                  className={`p-3 md:p-4 transition-all relative flex flex-col justify-between ${
                    esDiaValido ? "hover:bg-slate-50 dark:hover:bg-[#1a2336] cursor-pointer" : "bg-transparent opacity-20"
                  } ${
                    isSelectedDay ? "ring-2 ring-sky-500 dark:ring-[#00e5ff] rounded-lg shadow-lg z-10 bg-slate-50 dark:bg-[#1a2336]" : ""
                  }`}
                >
                  <div className="flex justify-between items-start w-full leading-none">
                    <span className={`text-[10px] font-black ${
                      dayNumber === 22 && shiftState !== "NOT_STARTED" && !viewingPrevMonth
                        ? "text-sky-600 dark:text-[#00e5ff] underline decoration-sky-600 dark:decoration-[#00e5ff] decoration-2"
                        : "text-slate-400"
                    }`}>
                      {esDiaValido ? dayNumber : ""}
                    </span>
                  </div>

                  <div className="w-full flex flex-col justify-center mt-3 flex-1">
                    {info ? (
                      <div className={`text-[8px] sm:text-[9px] font-black rounded-lg text-center py-1.5 mx-auto w-[95%] max-w-[120px] uppercase tracking-widest shadow-md border ${
                        info.tipo === "asistencia"
                          ? "bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/30"
                          : info.tipo === "tardanza"
                          ? "bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-500/30"
                          : "bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-500/30"
                      }`}
                      >
                        {info.valor}
                      </div>
                    ) : esDiaValido ? (
                      <span className="text-[8px] font-black text-slate-300 dark:text-slate-500 uppercase tracking-wider text-center block">Libre</span>
                    ) : null}
                  </div>
                </div>
              )
            })}
          </div>
        </main>

      </div>

      <BanosModal
        open={banosModalOpen}
        onOpenChange={setBanosModalOpen}
        banos={banos}
        currentUserName={selectedEmployee}
        onBanoSelected={(bano) => {
          startBanoUsage(bano.id, bano.nombre, selectedEmployee)
          setBanos((prev) => prev.map((item) => item.id === bano.id ? { ...item, estado: "ocupado", usuarioActual: selectedEmployee } : item))
          handleMarkAction("baño_start")
        }}
      />

      {/* MODAL DOCUMENTOS */}
      <Dialog open={showDocsModal} onOpenChange={setShowDocsModal}>
        <DialogContent className="max-w-2xl bg-white dark:bg-[#151c2c] border border-slate-200 dark:border-[#243049] text-slate-900 dark:text-white rounded-xl shadow-2xl p-6">
          <DialogHeader className="border-b border-slate-200 dark:border-[#243049] pb-4">
            <DialogTitle className="text-xl font-black text-sky-600 dark:text-[#00e5ff] flex items-center gap-2">
              <FileText size={24} />
              Gestión de Documentos Personales
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Aquí puedes ver, descargar y cargar tus documentos y constancias de trabajo oficiales.
            </DialogDescription>
          </DialogHeader>

          {/* List of current documents */}
          <div className="space-y-4 my-4 max-h-[250px] overflow-y-auto pr-1">
            <h4 className="text-xs font-black uppercase text-slate-500 dark:text-slate-400 tracking-wider">Mis Documentos Registrados ({documentsList.length})</h4>
            <div className="flex flex-col gap-2">
              {documentsList.map((doc) => (
                <div key={doc.id} className="flex justify-between items-center bg-slate-50 dark:bg-[#0b0f19] border border-slate-200 dark:border-[#243049] rounded-lg p-3 hover:shadow-sm transition-shadow">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-sky-100 dark:bg-sky-950/40 rounded-lg text-sky-600 dark:text-sky-400">
                      <FileText size={18} />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-800 dark:text-white truncate max-w-[250px]">{doc.name}</p>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400 font-semibold">{doc.category} · {doc.size} · Subido el {doc.date}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      onClick={() => alert(`Simulando descarga de: ${doc.name}`)}
                      className="text-slate-500 dark:text-slate-400 hover:text-sky-600 dark:hover:text-[#00e5ff] hover:bg-slate-100 dark:hover:bg-[#1a2336] h-8 w-8 rounded-lg cursor-pointer"
                      title="Descargar documento"
                    >
                      <Download size={16} />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      onClick={() => {
                        const filtered = documentsList.filter(d => d.id !== doc.id);
                        setDocumentsList(filtered);
                        localStorage.setItem("majo_documents", JSON.stringify(filtered));
                      }}
                      className="text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-[#1a2336] h-8 w-8 rounded-lg cursor-pointer"
                      title="Eliminar documento"
                    >
                      <Trash2 size={16} />
                    </Button>
                  </div>
                </div>
              ))}
              {documentsList.length === 0 && (
                <div className="text-center py-6 text-slate-400 border border-dashed border-slate-200 dark:border-[#243049] rounded-lg">
                  <p className="text-xs font-semibold">No tienes documentos registrados en este momento.</p>
                </div>
              )}
            </div>
          </div>

          <Separator className="bg-slate-200 dark:bg-[#243049] my-2" />

          {/* Form to simulate document upload */}
          <form onSubmit={(e) => {
            e.preventDefault();
            if (!newDocName.trim()) return;
            const newDoc = {
              id: Date.now().toString(),
              name: newDocName.endsWith(".pdf") ? newDocName : `${newDocName}.pdf`,
              category: newDocCategory,
              date: new Date().toISOString().split('T')[0],
              size: `${(Math.random() * 2 + 0.5).toFixed(1)} MB`
            };
            const updated = [...documentsList, newDoc];
            setDocumentsList(updated);
            localStorage.setItem("majo_documents", JSON.stringify(updated));
            setNewDocName("");
            setNewDocCategory("Otros");
          }} className="space-y-4">
            <h4 className="text-xs font-black uppercase text-slate-500 dark:text-slate-400 tracking-wider">Cargar Nuevo Documento (Simulado)</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-500 dark:text-slate-300 uppercase">Nombre del Documento</label>
                <input 
                  type="text" 
                  placeholder="Ej. Constancia_Estudios"
                  value={newDocName}
                  onChange={(e) => setNewDocName(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-[#0b0f19] border border-slate-200 dark:border-[#243049] text-xs font-bold text-slate-800 dark:text-white rounded-lg h-9 px-3 outline-none focus:ring-1 focus:ring-sky-500 dark:focus:ring-[#00e5ff]"
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-500 dark:text-slate-300 uppercase">Categoría</label>
                <Select onValueChange={setNewDocCategory} value={newDocCategory}>
                  <SelectTrigger className="w-full bg-slate-50 dark:bg-[#0b0f19] border border-slate-200 dark:border-[#243049] text-xs font-semibold text-slate-800 dark:text-white h-9 rounded-lg"><SelectValue placeholder="Seleccione..." /></SelectTrigger>
                  <SelectContent className="bg-white dark:bg-[#151c2c] border border-slate-200 dark:border-[#243049] text-slate-800 dark:text-white">
                    {["Contrato", "CV", "Identificación", "Certificado", "Otros"].map((cat) => (
                      <SelectItem key={cat} value={cat} className="font-bold text-[11px] hover:bg-slate-100 dark:hover:bg-[#24334a]">{cat}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="border border-dashed border-slate-200 dark:border-[#243049] rounded-lg p-3 text-center bg-slate-50 dark:bg-[#0b0f19]/30 flex flex-col justify-center items-center gap-1 hover:bg-slate-100/50 dark:hover:bg-[#0b0f19]/50 transition-colors">
              <UploadCloud size={24} className="text-slate-400 dark:text-slate-500" />
              <p className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase">Selección de Archivo Simulada</p>
              <p className="text-[9px] text-slate-400">El sistema procesará el archivo cargado de forma local.</p>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <DialogClose asChild>
                <Button type="button" variant="outline" className="text-xs font-black uppercase tracking-wider rounded-lg h-9 px-4 border-slate-200 dark:border-[#243049] bg-white dark:bg-[#0b0f19] hover:bg-slate-100 dark:hover:bg-[#1e293b] cursor-pointer">
                  Cerrar
                </Button>
              </DialogClose>
              <Button type="submit" className="text-xs font-black uppercase tracking-wider bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 text-white rounded-lg h-9 px-5 flex items-center gap-1.5 shadow-md shadow-sky-950/20 hover:scale-[1.02] transition-transform cursor-pointer">
                <Plus size={14} />
                Agregar Documento
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* MODAL RECIBOS POR HONORARIOS */}
      <Dialog open={showReceiptsModal} onOpenChange={setShowReceiptsModal}>
        <DialogContent className="max-w-2xl bg-white dark:bg-[#151c2c] border border-slate-200 dark:border-[#243049] text-slate-900 dark:text-white rounded-xl shadow-2xl p-6">
          <DialogHeader className="border-b border-slate-200 dark:border-[#243049] pb-4">
            <DialogTitle className="text-xl font-black text-violet-600 dark:text-[#c084fc] flex items-center gap-2">
              <Receipt size={24} />
              Declaración de Recibos por Honorarios
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Registra tu facturación mensual de recibos por honorarios emitidos para la empresa.
            </DialogDescription>
          </DialogHeader>

          {/* List of submitted receipts */}
          <div className="space-y-4 my-4 max-h-[180px] overflow-y-auto pr-1">
            <h4 className="text-xs font-black uppercase text-slate-500 dark:text-slate-400 tracking-wider">Historial de Recibos Registrados ({receiptsList.length})</h4>
            <div className="flex flex-col gap-2">
              {receiptsList.map((rec) => (
                <div key={rec.id} className="flex justify-between items-center bg-slate-50 dark:bg-[#0b0f19] border border-slate-200 dark:border-[#243049] rounded-lg p-3 hover:shadow-sm transition-shadow">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-violet-100 dark:bg-violet-950/40 rounded-lg text-violet-600 dark:text-violet-400">
                      <Receipt size={18} />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-800 dark:text-white">{rec.number} · <span className="text-emerald-600 dark:text-emerald-400 font-mono font-bold">S/. {rec.amount.toLocaleString()}</span></p>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400 font-semibold font-mono">Mes: {rec.month} · Declarado el {rec.date}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full border ${
                      rec.status === "Aprobado"
                        ? "bg-emerald-50 dark:bg-emerald-950/45 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800"
                        : "bg-amber-50 dark:bg-amber-950/45 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-800"
                    }`}>
                      {rec.status}
                    </span>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      onClick={() => alert(`Descargando comprobante fiscal: ${rec.number}`)}
                      className="text-slate-500 dark:text-slate-400 hover:text-violet-600 dark:hover:text-violet-400 hover:bg-slate-100 dark:hover:bg-[#1a2336] h-8 w-8 rounded-lg cursor-pointer"
                      title="Descargar Comprobante"
                    >
                      <Download size={15} />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <Separator className="bg-slate-200 dark:bg-[#243049] my-2" />

          {/* Form to submit new receipt */}
          <form onSubmit={(e) => {
            e.preventDefault();
            if (!receiptNumber.trim() || !receiptAmount) return;
            const newRec = {
              id: Date.now().toString(),
              month: MESES.find(m => m.value === receiptMonth)?.label ?? "Octubre",
              number: receiptNumber,
              amount: parseFloat(receiptAmount),
              date: new Date().toISOString().split('T')[0],
              status: "Pendiente"
            };
            const updated = [newRec, ...receiptsList];
            setReceiptsList(updated);
            localStorage.setItem("majo_receipts", JSON.stringify(updated));
            setReceiptNumber("");
            setReceiptAmount("");
          }} className="space-y-4">
            <h4 className="text-xs font-black uppercase text-slate-500 dark:text-slate-400 tracking-wider">Declarar Nuevo Recibo por Honorarios</h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-500 dark:text-slate-300 uppercase">Mes de Facturación</label>
                <Select onValueChange={setReceiptMonth} value={receiptMonth}>
                  <SelectTrigger className="w-full bg-slate-50 dark:bg-[#0b0f19] border border-slate-200 dark:border-[#243049] text-xs font-semibold text-slate-800 dark:text-white h-9 rounded-lg"><SelectValue placeholder="Seleccione..." /></SelectTrigger>
                  <SelectContent className="bg-white dark:bg-[#151c2c] border border-slate-200 dark:border-[#243049] text-slate-800 dark:text-white">
                    {MESES.map((m) => (
                      <SelectItem key={m.value} value={m.value} className="font-bold text-[11px] hover:bg-slate-100 dark:hover:bg-[#24334a]">{m.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-500 dark:text-slate-300 uppercase">Número de Recibo</label>
                <input 
                  type="text" 
                  placeholder="Ej. E001-0062"
                  value={receiptNumber}
                  onChange={(e) => setReceiptNumber(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-[#0b0f19] border border-slate-200 dark:border-[#243049] text-xs font-bold text-slate-800 dark:text-white rounded-lg h-9 px-3 outline-none focus:ring-1 focus:ring-violet-500 dark:focus:ring-[#c084fc]"
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-500 dark:text-slate-300 uppercase">Monto Total (S/.)</label>
                <input 
                  type="number" 
                  placeholder="1500"
                  value={receiptAmount}
                  onChange={(e) => setReceiptAmount(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-[#0b0f19] border border-slate-200 dark:border-[#243049] text-xs font-bold text-slate-800 dark:text-white rounded-lg h-9 px-3 outline-none focus:ring-1 focus:ring-violet-500 dark:focus:ring-[#c084fc]"
                  min="1"
                  required
                />
              </div>
            </div>

            <div className="border border-dashed border-slate-200 dark:border-[#243049] rounded-lg p-2.5 text-center bg-slate-50 dark:bg-[#0b0f19]/30 flex justify-center items-center gap-2 hover:bg-slate-100/50 dark:hover:bg-[#0b0f19]/50 transition-colors">
              <UploadCloud size={24} className="text-slate-400 dark:text-slate-500" />
              <div>
                <p className="text-[9px] font-black text-slate-500 dark:text-slate-400 uppercase leading-none">Adjuntar Archivo XML / PDF (Simulado)</p>
                <p className="text-[8px] text-slate-400 mt-1">El archivo se guardará virtualmente para RRHH.</p>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <DialogClose asChild>
                <Button type="button" variant="outline" className="text-xs font-black uppercase tracking-wider rounded-lg h-9 px-4 border-slate-200 dark:border-[#243049] bg-white dark:bg-[#0b0f19] hover:bg-slate-100 dark:hover:bg-[#1e293b] cursor-pointer">
                  Cerrar
                </Button>
              </DialogClose>
              <Button type="submit" className="text-xs font-black uppercase tracking-wider bg-gradient-to-r from-violet-600 to-fuchsia-700 hover:from-violet-500 hover:to-fuchsia-600 text-white rounded-lg h-9 px-5 flex items-center gap-1.5 shadow-md shadow-violet-950/20 hover:scale-[1.02] transition-transform cursor-pointer">
                <Send size={14} />
                Registrar Recibo
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* MODAL DETALLE DEL DÍA */}
      <Dialog open={!!selectedDayInfo} onOpenChange={(open) => { if (!open) setSelectedDayInfo(null) }}>
        <DialogContent className="max-w-md bg-white dark:bg-[#151c2c] border border-slate-200 dark:border-[#243049] text-slate-900 dark:text-white rounded-xl shadow-2xl p-6">
          <DialogHeader className="border-b border-slate-200 dark:border-[#243049] pb-4">
            <DialogTitle className="text-xl font-black text-sky-600 dark:text-[#00e5ff] flex items-center gap-2">
              <Clock size={22} />
              Registros del día {selectedDayInfo?.day}
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {selectedDayInfo && (
                <>
                  {MESES.find(m => m.value === selectedDayInfo.mes)?.label} {selectedDayInfo.anio} · <span className="font-bold text-slate-600 dark:text-slate-300">{selectedEmployee}</span>
                </>
              )}
            </DialogDescription>
          </DialogHeader>

          <div className="mt-4 space-y-3">
            {(() => {
              if (!selectedDayInfo) return null
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              const dayEntry = (empData?.calendar || []).find((c: any) => c.dia === selectedDayInfo.day && c.mes === selectedDayInfo.mes && c.anio === selectedDayInfo.anio)
              const reg = empData?.registeredTimes || {}

              // Only show registeredTimes for the actual current day (day 22 in current month)
              const isCurrentActiveDay = selectedDayInfo.day === 22 && selectedDayInfo.mes === mes && selectedDayInfo.anio === anio

              const records = [
                { label: "Entrada", icon: <LogIn size={15} className="text-emerald-500" />, value: isCurrentActiveDay ? reg.entrada : dayEntry ? "08:00 AM" : null, color: "emerald" },
                { label: "Inicio Break", icon: <Coffee size={15} className="text-amber-500" />, value: isCurrentActiveDay ? reg.breakInicio : dayEntry ? "10:30 AM" : null, color: "amber" },
                { label: "Fin Break", icon: <Coffee size={15} className="text-amber-400" />, value: isCurrentActiveDay ? reg.breakFin : dayEntry ? "10:45 AM" : null, color: "amber" },
                { label: "Inicio Almuerzo", icon: <Utensils size={15} className="text-orange-500" />, value: isCurrentActiveDay ? reg.almuerzoInicio : dayEntry ? "01:00 PM" : null, color: "orange" },
                { label: "Fin Almuerzo", icon: <Utensils size={15} className="text-orange-400" />, value: isCurrentActiveDay ? reg.almuerzoFin : dayEntry ? "02:00 PM" : null, color: "orange" },
                { label: "Inicio Baño", icon: <Smile size={15} className="text-purple-500" />, value: isCurrentActiveDay ? reg.bañoInicio : null, color: "purple" },
                { label: "Fin Baño", icon: <Smile size={15} className="text-purple-400" />, value: isCurrentActiveDay ? reg.bañoFin : null, color: "purple" },
                { label: "Salida", icon: <LogOut size={15} className="text-rose-500" />, value: isCurrentActiveDay ? reg.salida : dayEntry ? "06:00 PM" : null, color: "rose" },
              ]

              const hasAny = records.some(r => r.value)

              if (!hasAny && !dayEntry) {
                return (
                  <div className="flex flex-col items-center justify-center py-8 gap-3 text-center">
                    <XCircle size={36} className="text-slate-300 dark:text-slate-600" />
                    <p className="text-sm font-bold text-slate-400 dark:text-slate-500">Sin registros para este día</p>
                    <p className="text-[11px] text-slate-400 dark:text-slate-600">El colaborador no marcó asistencia.</p>
                  </div>
                )
              }

              return (
                <div className="flex flex-col gap-2">
                  {dayEntry && (
                    <div className={`text-[9px] font-black uppercase tracking-widest px-3 py-1.5 rounded-full border w-fit mb-1 ${
                      dayEntry.tipo === "asistencia"
                        ? "bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-600/30"
                        : dayEntry.tipo === "tardanza"
                        ? "bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-600/30"
                        : "bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-600/30"
                    }`}>
                      Estado: {dayEntry.tipo}
                    </div>
                  )}
                  {records.map((r, i) => r.value ? (
                    <div key={i} className="flex items-center justify-between bg-slate-50 dark:bg-[#0b0f19] border border-slate-200 dark:border-[#243049] rounded-lg px-4 py-2.5">
                      <div className="flex items-center gap-2.5">
                        {r.icon}
                        <span className="text-xs font-bold text-slate-600 dark:text-slate-300">{r.label}</span>
                      </div>
                      <span className="text-xs font-black text-slate-800 dark:text-white font-mono tabular-nums">{r.value}</span>
                    </div>
                  ) : null)}
                </div>
              )
            })()}
          </div>

          <div className="flex justify-end mt-5 pt-4 border-t border-slate-200 dark:border-[#243049]">
            <DialogClose asChild>
              <Button type="button" variant="outline" className="text-xs font-black uppercase tracking-wider rounded-lg h-9 px-5 border-slate-200 dark:border-[#243049] bg-white dark:bg-[#0b0f19] hover:bg-slate-100 dark:hover:bg-[#1e293b] cursor-pointer">
                Cerrar
              </Button>
            </DialogClose>
          </div>
        </DialogContent>
      </Dialog>

    </div>
  )
}

function Pencil({ size }: { size: number }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
    </svg>
  )
}