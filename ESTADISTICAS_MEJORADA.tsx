/***
 * ESTADÍSTICAS PAGE - Versión Mejorada con Dark Mode Global
 * 
 * Esta es la versión actualizada que usa:
 * - Componentes Dark Mode reutilizables
 * - Estilos globales automáticos
 * - Contraste perfecto en modo oscuro
 * 
 * Coloca este código en: src/app/(dashboard)/estadisticas/page.tsx
 */

"use client"
import * as React from "react"
import { useState, useEffect, useMemo } from "react"
import { Users, Search, Pencil, Clock, XCircle } from "lucide-react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { DarkSelect } from "@/components/ui/dark-select"
import { DarkCard } from "@/components/ui/dark-card"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Separator } from "@/components/ui/separator"

const tiposEmpleado = ["Administrativo", "Operativo", "Supervisión"]
const cargos = ["Analista", "Supervisor", "Auxiliar", "Coordinador"]
const areas = ["RRHH", "Sistemas", "Ventas", "Operaciones"]
const empleados = ["Keneth David", "María López", "Carlos Paredes", "Ana Torres"]
const anios = ["2024", "2025", "2026"]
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
const dias = Array.from({ length: 31 }, (_, index) => String(index + 1))

const dataCalendario = [
  {
    dia: 2,
    valor: "6:48",
    tipo: "asistencia",
    mes: "10",
    anio: "2025",
    subtexto: "Entrada puntual",
    tipoEmpleado: "Administrativo",
    cargo: "Analista",
    area: "RRHH",
    empleado: "Keneth David",
  },
  {
    dia: 8,
    valor: "FALTA",
    tipo: "falta",
    mes: "10",
    anio: "2025",
    tipoEmpleado: "Operativo",
    cargo: "Auxiliar",
    area: "Operaciones",
    empleado: "María López",
  },
  {
    dia: 15,
    valor: "FALTA",
    tipo: "falta",
    mes: "10",
    anio: "2025",
    tipoEmpleado: "Operativo",
    cargo: "Auxiliar",
    area: "Operaciones",
    empleado: "Carlos Paredes",
  },
  {
    dia: 16,
    valor: "FALTA",
    tipo: "falta",
    mes: "10",
    anio: "2025",
    hoy: true,
    tipoEmpleado: "Supervisión",
    cargo: "Supervisor",
    area: "Ventas",
    empleado: "Ana Torres",
  },
  {
    dia: 17,
    valor: "6:30",
    tipo: "tardanza",
    mes: "10",
    anio: "2025",
    subtexto: "Familia Mendoza",
    tipoEmpleado: "Administrativo",
    cargo: "Coordinador",
    area: "Sistemas",
    empleado: "Keneth David",
  },
  {
    dia: 25,
    valor: "6:10",
    tipo: "asistencia",
    mes: "11",
    anio: "2025",
    tipoEmpleado: "Administrativo",
    cargo: "Analista",
    area: "RRHH",
    empleado: "María López",
  },
]

const getDaysInMonth = (year: number, month: number) => new Date(year, month, 0).getDate()

export default function EstadisticasPage() {
  const [currentTime, setCurrentTime] = useState(new Date())
  const [showStats, setShowStats] = useState(false)
  const [tipoEmpleado, setTipoEmpleado] = useState("")
  const [cargo, setCargo] = useState("")
  const [area, setArea] = useState("")
  const [empleado, setEmpleado] = useState("")
  const [anio, setAnio] = useState("2025")
  const [mes, setMes] = useState("10")
  const [dia, setDia] = useState("")

  useEffect(() => {
    const clock = setInterval(() => setCurrentTime(new Date()), 1000)
    return () => clearInterval(clock)
  }, [])

  const formattedTime = currentTime.toLocaleTimeString("es-PE", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  })
  const formattedDate = currentTime.toLocaleDateString("es-PE", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  })

  const monthLabel = meses.find((item) => item.value === mes)?.label ?? "Octubre"
  const daysInMonth = getDaysInMonth(Number(anio), Number(mes))
  const firstWeekday = new Date(Number(anio), Number(mes) - 1, 1).getDay()

  const filteredCalendarData = useMemo(
    () =>
      dataCalendario.filter((item) => {
        return (
          item.mes === mes &&
          item.anio === anio &&
          (!tipoEmpleado || item.tipoEmpleado === tipoEmpleado) &&
          (!cargo || item.cargo === cargo) &&
          (!area || item.area === area) &&
          (!empleado || item.empleado === empleado) &&
          (!dia || String(item.dia) === dia)
        )
      }),
    [mes, anio, tipoEmpleado, cargo, area, empleado, dia]
  )

  const handleClearFilters = () => {
    setShowStats(false)
    setTipoEmpleado("")
    setCargo("")
    setArea("")
    setEmpleado("")
    setAnio("2025")
    setMes("10")
    setDia("")
  }

  return (
    <div className="w-full min-h-[calc(100vh-1rem)] p-5 md:p-8 flex flex-col gap-5 font-inter text-slate-900 dark:text-white">
      {/* Header */}
      <header className="flex flex-wrap justify-between items-start gap-4">
        <div className="space-y-1">
          <h1 className="text-3xl font-black tracking-tighter uppercase text-[#004a99] leading-none">
            Estadísticas
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-300 font-medium">
            Panel de análisis —{" "}
            <span className="font-black text-[#0061bd]">Keneth David</span>
          </p>
        </div>
        <div className="text-right">
          <p className="text-3xl font-black text-[#004a99] leading-none tabular-nums">
            {formattedTime}
          </p>
          <p className="text-[11px] font-bold text-slate-700 dark:text-slate-300 mt-1 capitalize">
            {formattedDate}
          </p>
        </div>
      </header>

      <Separator className="bg-slate-200 dark:bg-slate-700" />

      {/* Filtros */}
      <DarkCard title="Filtros de Búsqueda" subtitle="Personaliza tu análisis">
        <div className="flex flex-col gap-5">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 xl:grid-cols-7 gap-3">
            <DarkSelect
              label="Tipo Empleado"
              placeholder="Seleccione..."
              options={[
                { value: "", label: "Todos" },
                ...tiposEmpleado.map((item) => ({ value: item, label: item })),
              ]}
              onValueChange={setTipoEmpleado}
              value={tipoEmpleado}
            />

            <DarkSelect
              label="Cargo"
              placeholder="Seleccione..."
              options={[
                { value: "", label: "Todos" },
                ...cargos.map((item) => ({ value: item, label: item })),
              ]}
              onValueChange={setCargo}
              value={cargo}
            />

            <DarkSelect
              label="Área"
              placeholder="Seleccione..."
              options={[
                { value: "", label: "Todos" },
                ...areas.map((item) => ({ value: item, label: item })),
              ]}
              onValueChange={setArea}
              value={area}
            />

            <DarkSelect
              label="Empleado"
              placeholder="Seleccione..."
              options={[
                { value: "", label: "Todos" },
                ...empleados.map((item) => ({ value: item, label: item })),
              ]}
              onValueChange={setEmpleado}
              value={empleado}
            />

            <DarkSelect
              label="Año"
              placeholder="Seleccione..."
              options={anios.map((item) => ({ value: item, label: item }))}
              onValueChange={setAnio}
              value={anio}
            />

            <DarkSelect
              label="Mes"
              placeholder="Seleccione..."
              options={meses}
              onValueChange={setMes}
              value={mes}
            />

            <DarkSelect
              label="Día"
              placeholder="Seleccione..."
              options={[
                { value: "", label: "Todos" },
                ...dias.map((item) => ({ value: item, label: item })),
              ]}
              onValueChange={setDia}
              value={dia}
            />
          </div>

          {/* Botones */}
          <div className="flex gap-2 pt-4 border-t border-slate-200 dark:border-slate-700">
            <Button
              onClick={() => setShowStats(true)}
              className="bg-[#004a99] hover:bg-[#0061bd] text-white font-black text-[10px] px-6 h-8 rounded-md shadow-sm uppercase"
            >
              Aplicar Filtro
            </Button>
            <Button
              onClick={handleClearFilters}
              variant="outline"
              className="text-slate-500 dark:text-slate-200 font-black text-[10px] px-6 h-8 rounded-md border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 shadow-sm uppercase"
            >
              Limpiar
            </Button>
          </div>
        </div>
      </DarkCard>

      {/* Empty State */}
      {!showStats && (
        <div className="flex flex-col items-center justify-center py-24 text-slate-400 dark:text-slate-500 bg-slate-50 dark:bg-slate-950 border border-dashed border-slate-200 dark:border-slate-700 rounded-xl">
          <Search size={48} className="mb-4 opacity-20" />
          <p className="text-sm font-semibold">
            Aplica un filtro para visualizar las estadísticas del empleado.
          </p>
        </div>
      )}

      {/* Estadísticas */}
      {showStats && (
        <>
          {/* Cards de Métricas */}
          <div className="grid grid-cols-1 xl:grid-cols-5 gap-3">
            {[
              {
                t: "ASISTENCIAS",
                v: "20",
                i: <Users size={20} className="text-blue-500/80" />,
              },
              {
                t: "TARDANZAS",
                v: "1",
                i: <Clock size={20} className="text-amber-500/80" />,
              },
              {
                t: "FALTAS",
                v: "3",
                i: <XCircle size={20} className="text-red-500/80" />,
              },
              {
                t: "T. TARDANZA",
                v: "01:05",
                i: <Clock size={20} className="text-cyan-500/80" />,
              },
              {
                t: "T. BAÑO",
                v: "2:44",
                i: <Users size={20} className="text-purple-500/80" />,
              },
            ].map((s, idx) => (
              <Card
                key={idx}
                className="border border-slate-200 dark:border-slate-700 shadow-md dark:shadow-lg rounded-xl p-4 bg-white dark:bg-slate-900 flex flex-col justify-between transition-all hover:shadow-lg dark:hover:shadow-xl"
              >
                <span className="text-[10px] xl:text-xs font-semibold text-slate-500 dark:text-slate-300 uppercase tracking-wider mb-2">
                  {s.t}
                </span>
                <div className="flex items-center justify-between w-full">
                  <span className="text-2xl xl:text-3xl font-bold text-slate-900 dark:text-white leading-none tracking-tighter">
                    {s.v}
                  </span>
                  <div className="p-2 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex-shrink-0">
                    {s.i}
                  </div>
                </div>
              </Card>
            ))}
          </div>

          {/* Calendario */}
          <div className="bg-white dark:bg-slate-900 rounded-xl shadow-xl border border-slate-200 dark:border-slate-700 overflow-hidden flex flex-col flex-1 min-h-[420px] transition-colors duration-300">
            {/* Calendar Header */}
            <div className="p-4 border-b border-slate-100 dark:border-slate-700 flex flex-col gap-4 sm:flex-row justify-between items-start sm:items-center bg-slate-50 dark:bg-slate-800">
              <div className="space-y-1">
                <p className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-400 dark:text-slate-300">
                  Calendario filtrado
                </p>
                <h2 className="text-lg font-black text-slate-900 dark:text-white">
                  {monthLabel} {anio}
                </h2>
                <p className="text-sm text-slate-500 dark:text-slate-300">
                  {empleado ? `Empleado: ${empleado}` : "Todos los empleados"} ·{" "}
                  {tipoEmpleado ? `Tipo: ${tipoEmpleado}` : "Cualquier tipo"}
                </p>
              </div>
              <Tabs defaultValue="día" className="h-9">
                <TabsList className="bg-slate-100 dark:bg-slate-700 h-9 p-1 rounded-md">
                  {["Día", "Semana", "Año"].map((tab) => (
                    <TabsTrigger
                      key={tab}
                      value={tab.toLowerCase()}
                      className="h-7 px-4 text-[10px] sm:text-xs font-black data-[state=active]:bg-white dark:data-[state=active]:bg-slate-600 data-[state=active]:text-[#004a99] dark:data-[state=active]:text-[#63b3ed]"
                    >
                      {tab}
                    </TabsTrigger>
                  ))}
                </TabsList>
              </Tabs>
            </div>

            {/* Days Header */}
            <div className="grid grid-cols-7 bg-slate-100 dark:bg-slate-800 border-b border-slate-100 dark:border-slate-700 uppercase shrink-0">
              {["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"].map((d) => (
                <div
                  key={d}
                  className="text-center py-2 text-[9px] font-black text-slate-600 dark:text-slate-300 tracking-widest"
                >
                  {d}
                </div>
              ))}
            </div>

            {/* Calendar Grid */}
            <div className="grid grid-cols-7 grid-rows-5 divide-x divide-y divide-slate-100 dark:divide-slate-700 bg-white dark:bg-slate-900 flex-1">
              {Array.from({ length: 35 }).map((_, index) => {
                const dayNumber = index - firstWeekday + 1
                const esDiaValido = dayNumber > 0 && dayNumber <= daysInMonth
                const info = filteredCalendarData.find((d) => d.dia === dayNumber)
                const isSelectedDay = dia && String(dayNumber) === dia

                return (
                  <div
                    key={index}
                    className={`p-3 md:p-4 transition-all relative flex flex-col justify-between group ${
                      esDiaValido
                        ? "hover:bg-slate-50 dark:hover:bg-slate-800/50"
                        : "bg-transparent"
                    } ${isSelectedDay ? "ring-2 ring-[#004a99] dark:ring-[#63b3ed]/70 rounded-2xl" : ""}`}
                  >
                    <div className="flex justify-between items-start w-full leading-none">
                      <span
                        className={`text-xs font-bold ${
                          info?.hoy
                            ? "text-sky-600 dark:text-sky-400"
                            : "text-slate-600 dark:text-slate-400"
                        }`}
                      >
                        {esDiaValido ? dayNumber : ""}
                      </span>
                      {esDiaValido && (
                        <button className="opacity-0 group-hover:opacity-100 transition-opacity text-slate-400 dark:text-slate-500 hover:text-amber-500 dark:hover:text-amber-400">
                          <Pencil size={14} />
                        </button>
                      )}
                    </div>

                    <div className="w-full flex flex-col justify-center mt-2 flex-1">
                      {info ? (
                        <div
                          className={`text-[9px] sm:text-[10px] font-black rounded-md text-center py-1 mx-auto w-[90%] max-w-[120px] uppercase tracking-wider shadow-sm border ${
                            info.tipo === "asistencia"
                              ? "bg-green-100 text-green-700 border-green-200 dark:bg-green-900/40 dark:text-green-300 dark:border-green-700"
                              : info.tipo === "tardanza"
                              ? "bg-amber-100 text-amber-600 border-amber-200 dark:bg-amber-900/40 dark:text-amber-300 dark:border-amber-700"
                              : "bg-red-100 text-red-600 border-red-200 dark:bg-red-900/40 dark:text-red-300 dark:border-red-700"
                          }`}
                        >
                          {info.valor}
                        </div>
                      ) : esDiaValido ? (
                        <span className="text-[10px] text-slate-400 dark:text-slate-500">
                          Libre
                        </span>
                      ) : null}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </>
      )}
    </div>
  )
}
