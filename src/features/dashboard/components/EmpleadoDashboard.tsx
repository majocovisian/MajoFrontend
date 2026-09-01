"use client"

import { useEffect, useState } from "react"
import { useClock } from "@/features/dashboard/hooks/useClock"
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { LogIn, LogOut, Bath, Coffee, Utensils, FileText, Receipt, Clock } from "lucide-react"
import { BanosModal } from "@/features/banos/components/BanosModal"
import { useBanoTimer } from "@/features/banos/hooks/useBanoTimer"
import { banosMock } from "@/mocks/banos.mock"
import { useLayoutSession } from "@/features/layout/hooks/useLayoutSession"
import type { Bano } from "@/types/bano.types"

// 🟢 BUENA PRÁCTICA: Centralizar las reglas de negocio del negocio.
// Controla qué botón se habilita según el estado actual del flujo.
function getButtonAuthorization(shiftState: string) {
  return {
    isEntradaHabilitada: shiftState === 'NOT_STARTED',
    isSalidaHabilitada: ['WORKING', 'BREAK', 'LUNCH', 'BATH'].includes(shiftState),
    isBathHabilitado: shiftState !== 'ENDED',
    isBreakHabilitado: ['WORKING', 'BREAK'].includes(shiftState),
    isLunchHabilitado: ['WORKING', 'LUNCH'].includes(shiftState),
  }
}

export function EmpleadoDashboard() {
  const { currentTime } = useClock()
  const { user } = useLayoutSession()
  const { isInBano, activeBano, tiempoTranscurrido, formatDuracion, startBanoUsage, endBanoUsage, getAllRecords } = useBanoTimer()
  
  // Estado inicial limpio
  const [shiftState, setShiftState] = useState<'NOT_STARTED' | 'WORKING' | 'BREAK' | 'LUNCH' | 'BATH' | 'ENDED'>('NOT_STARTED')
  const [history, setHistory] = useState<Array<{ type: string, time: string, border: string }>>([])
  const [timers, setTimers] = useState({ entrada: 0, break: 0, lunch: 0, bath: 1200 })
  const [banosModalOpen, setBanosModalOpen] = useState(false)
  const [banoRecords, setBanoRecords] = useState<any[]>([])
  const [banos, setBanos] = useState<Bano[]>(banosMock)

  // 🟢 LA SOLUCIÓN CORRECTA AL RECARGAR: 
  // Cuando la página se monta por primera vez, limpiamos los residuos del localStorage/sessionStorage
  // para liberar los botones sin alterar las propiedades del componente.
  useEffect(() => {
    if (typeof window !== "undefined") {
      // Revisa cómo llamaste a las llaves en tu Zustand o Contexto. Comúnmente son así:
      localStorage.removeItem("attendance-storage") 
      localStorage.removeItem("shift-state")
      sessionStorage.clear() // Limpieza total de sesión de pruebas
    }
  }, [])

  // Cargar registros de baños
  useEffect(() => {
    const records = getAllRecords()
    setBanoRecords(records)
  }, [])

  // Cronómetros activos
  useEffect(() => {
    const interval = setInterval(() => {
      setTimers(prev => {
        if (shiftState === 'WORKING') return { ...prev, entrada: prev.entrada + 1 }
        if (shiftState === 'BREAK') return { ...prev, break: prev.break + 1 }
        if (shiftState === 'LUNCH') return { ...prev, lunch: prev.lunch + 1 }
        if (shiftState === 'BATH') return { ...prev, bath: prev.bath > 0 ? prev.bath - 1 : 0 }
        return prev
      })
    }, 1000)
    return () => clearInterval(interval)
  }, [shiftState])

  const formatTimer = (totalSeconds: number) => {
    const hrs = Math.floor(totalSeconds / 3600)
    const mins = Math.floor((totalSeconds % 3600) / 60)
    const secs = totalSeconds % 60
    return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  const handleMarcar = (tipo: string, nuevoEstado: typeof shiftState, colorBorde: string) => {
    const horaActual = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true })
    setShiftState(nuevoEstado)
    setHistory(prev => [...prev, { type: tipo, time: horaActual, border: colorBorde }])
  }

  const handleBanoSelected = async (banoId: string) => {
    const bano = banos.find((item) => item.id === banoId)
    if (!bano) return

    await startBanoUsage(bano.id, bano.nombre, user?.name || "Empleado")
    setBanos((prev) =>
      prev.map((item) =>
        item.id === bano.id
          ? {
              ...item,
              estado: "ocupado",
              ocupado_por: {
                id: String(user?.id ?? "empleado"),
                nombres: user?.name || "Empleado",
                apellidos: "",
                hora_inicio: new Date().toISOString(),
              },
            }
          : item
      )
    )
    setShiftState('BATH')
    const horaActual = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true })
    setHistory(prev => [...prev, { type: `Baño: ${bano.nombre}`, time: horaActual, border: 'border-l-teal-500' }])
  }

  const handleRetornarBano = () => {
    if (isInBano) {
      const record = endBanoUsage()
      if (record) {
        setBanoRecords(prev => [...prev, record])
      }
      setShiftState('WORKING')
      if (activeBano) {
        setBanos((prev) =>
          prev.map((item) =>
            item.id === activeBano.banoId
              ? { ...item, estado: "disponible", ocupado_por: null }
              : item
          )
        )
      }
      const horaActual = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true })
      setHistory(prev => [...prev, { type: 'Retorno Baño', time: horaActual, border: 'border-l-teal-500' }])
    }
  }

  // Evaluamos las reglas de negocio dinámicamente
  const auth = getButtonAuthorization(shiftState)

  return (
    <div className="w-full space-y-6 p-6 bg-slate-50 dark:bg-[#0b0f19] text-slate-900 dark:text-white font-sans">
      
      {/* BANNER BIENVENIDA */}
      <div className="bg-white dark:bg-[#1a2333] border border-slate-100 dark:border-[#2a374a] rounded-2xl p-6 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="space-y-1">
          <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">Módulo de Control de Asistencia</span>
          <h1 className="text-3xl font-black text-slate-900 dark:text-white">¡Hola, Keneth David!</h1>
          <p className="text-xs text-slate-500 font-medium">Cargo: Asesor de Ventas • Área: RRHH • Fecha: miércoles, 3 de junio de 2026</p>
        </div>
        <div className="text-right bg-blue-50/50 dark:bg-blue-950/20 border border-blue-100 dark:border-blue-900/30 p-4 rounded-2xl min-w-[200px]">
          <p className="text-3xl font-black text-blue-600 dark:text-blue-400 font-mono">
            {currentTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true })}
          </p>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Hora Oficial del Servidor</p>
        </div>
      </div>

      {/* PANEL DE ACCIONES DE JORNADA */}
      <Card className="border border-slate-100 dark:border-[#2a374a] shadow-sm rounded-2xl bg-white dark:bg-[#1a2333]">
        <div className="p-4 bg-slate-50/50 dark:bg-[#141b2d] border-b border-slate-100 dark:border-[#2a374a] flex items-center gap-2">
          <Clock size={16} className="text-blue-600" />
          <h3 className="text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300">Panel de Acciones de Jornada</h3>
        </div>
        <CardContent className="p-5 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-4">
          
          {/* ENTRADA */}
          <Button
            disabled={!auth.isEntradaHabilitada}
            onClick={() => handleMarcar('Entrada', 'WORKING', 'border-l-blue-500')}
            className={`h-24 flex flex-col items-center justify-center gap-2 rounded-xl transition-all border ${
              shiftState === 'WORKING' ? 'bg-blue-600 text-white shadow-md border-blue-700' : 'bg-white dark:bg-[#1e293b]'
            }`}
          >
            <LogIn size={20} />
            <span className="text-xs font-bold uppercase">Entrada</span>
            <span className="text-[10px] font-mono">{formatTimer(timers.entrada)}</span>
          </Button>

          {/* SALIDA */}
          <Button
            disabled={!auth.isSalidaHabilitada}
            onClick={() => handleMarcar('Salida', 'ENDED', 'border-l-red-500')}
            className={`h-24 flex flex-col items-center justify-center gap-2 rounded-xl transition-all border ${
              shiftState === 'ENDED' ? 'bg-red-600 text-white shadow-md border-red-700' : 'bg-white dark:bg-[#1e293b]'
            }`}
          >
            <LogOut size={20} />
            <span className="text-xs font-bold uppercase">Salida</span>
          </Button>

          {/* IR AL BAÑO */}
          <Button
            disabled={!auth.isBathHabilitado}
            onClick={() => isInBano ? handleRetornarBano() : setBanosModalOpen(true)}
            className={`h-24 flex flex-col items-center justify-center gap-2 rounded-xl transition-all border ${
              isInBano ? 'bg-teal-600 text-white shadow-md animate-pulse' : 'bg-white dark:bg-[#1e293b]'
            }`}
          >
            <Bath size={20} />
            <span className="text-xs font-bold uppercase">{isInBano ? 'Retornar' : 'Ir al Baño'}</span>
            <span className="text-[10px] font-mono">{isInBano ? formatDuracion(tiempoTranscurrido ?? 0) : formatTimer(timers.bath)}</span>
          </Button>

          {/* INICIAR BREAK */}
          <Button
            disabled={!auth.isBreakHabilitado}
            onClick={() => handleMarcar(shiftState === 'BREAK' ? 'Break Fin' : 'Break Inicio', shiftState === 'BREAK' ? 'WORKING' : 'BREAK', 'border-l-amber-500')}
            className={`h-24 flex flex-col items-center justify-center gap-2 rounded-xl transition-all border ${
              shiftState === 'BREAK' ? 'bg-amber-600 text-white shadow-md' : 'bg-white dark:bg-[#1e293b]'
            }`}
          >
            <Coffee size={20} />
            <span className="text-xs font-bold uppercase">{shiftState === 'BREAK' ? 'Fin Break' : 'Iniciar Break'}</span>
          </Button>

          {/* INICIAR ALMUERZO */}
          <Button
            disabled={!auth.isLunchHabilitado}
            onClick={() => handleMarcar(shiftState === 'LUNCH' ? 'Almuerzo Fin' : 'Almuerzo Inicio', shiftState === 'LUNCH' ? 'WORKING' : 'LUNCH', 'border-l-purple-500')}
            className={`h-24 flex flex-col items-center justify-center gap-2 rounded-xl transition-all border ${
              shiftState === 'LUNCH' ? 'bg-purple-600 text-white shadow-md' : 'bg-white dark:bg-[#1e293b]'
            }`}
          >
            <Utensils size={20} />
            <span className="text-xs font-bold uppercase">{shiftState === 'LUNCH' ? 'Fin Almuerzo' : 'Almuerzo'}</span>
          </Button>

          {/* DOCUMENTOS */}
          <a href="#" className="h-24 flex flex-col items-center justify-center gap-2 rounded-xl bg-blue-600 text-white shadow-md text-center">
            <FileText size={20} />
            <span className="text-xs font-bold uppercase">Documentos</span>
          </a>

          {/* RECIBOS POR HONORARIOS */}
          <a href="#" className="h-24 flex flex-col items-center justify-center gap-2 rounded-xl bg-purple-600 text-white shadow-md text-center">
            <Receipt size={20} />
            <span className="text-xs font-bold uppercase text-[11px]">Rec. Honorarios</span>
          </a>

        </CardContent>
      </Card>

      {/* HISTORIAL DE TIMESTAMPS */}
      <Card className="border border-slate-100 dark:border-[#2a374a] shadow-sm rounded-2xl bg-white dark:bg-[#1a2333]">
        <div className="p-4 bg-slate-50/50 dark:bg-[#141b2d] border-b border-slate-100 dark:border-[#2a374a] flex items-center gap-2">
          <Clock size={16} className="text-blue-600" />
          <h3 className="text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300">Historial de Timestamps del Día de Hoy</h3>
        </div>
        <CardContent className="p-5 flex flex-wrap gap-4 justify-start">
          {history.length > 0 ? (
            history.map((item, i) => (
              <div key={i} className={`bg-slate-50 dark:bg-[#0b0f19]/60 px-4 py-2.5 rounded-xl border border-slate-100 dark:border-[#2a374a] border-l-4 ${item.border} min-w-[130px] flex flex-col justify-center`}>
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider">{item.type}</span>
                <span className="text-xs font-bold text-slate-700 dark:text-slate-200 font-mono mt-0.5">{item.time}</span>
              </div>
            ))
          ) : (
            <p className="text-xs text-slate-400 font-medium py-2">No hay marcas registradas. ¡El sistema se reinició correctamente para pruebas!</p>
          )}
        </CardContent>
      </Card>

      {/* REGISTROS DE BAÑOS */}
      {banoRecords.length > 0 && (
        <Card className="border border-slate-100 dark:border-[#2a374a] shadow-sm rounded-2xl bg-white dark:bg-[#1a2333]">
          <div className="p-4 bg-slate-50/50 dark:bg-[#141b2d] border-b border-slate-100 dark:border-[#2a374a] flex items-center gap-2">
            <Bath size={16} className="text-teal-600" />
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300">Registro de Uso de Baños</h3>
          </div>
          <CardContent className="p-5 space-y-3">
            {banoRecords.map((record, i) => (
              <div key={i} className="p-3 bg-teal-50 dark:bg-teal-950/20 border border-teal-200 dark:border-teal-900/50 rounded-lg">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm font-bold text-slate-900 dark:text-white">{record.banoNombre}</p>
                    <p className="text-xs text-slate-600 dark:text-slate-400">Entrada: {record.horaEntrada}</p>
                    <p className="text-xs text-slate-600 dark:text-slate-400">Salida: {record.horaSalida || "En uso"}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-teal-600 dark:text-teal-400 font-mono">
                      {record.duracion ? `${Math.floor(record.duracion / 60)}m ${record.duracion % 60}s` : "En uso"}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* MODAL DE SELECCIÓN DE BAÑOS */}
      <BanosModal
        open={banosModalOpen}
        onOpenChange={setBanosModalOpen}
        banos={banos}
        currentUserName={user?.name}
        onBanoSelected={handleBanoSelected}
      />
    </div>
  )
}