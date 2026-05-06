"use client"

import * as React from "react"
import { useState, useEffect } from "react"
import {
  Users, UserCheck, Clock, UserMinus, TrendingUp,
  BarChart3, Activity, CheckCircle2, AlertCircle, Calendar,
  ArrowUpRight, ArrowDownRight, Timer, Bath, FileText, Receipt
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
  type ChartConfig,
} from "@/components/ui/chart"
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts"

/* ─── Datos de demostración (listos para backend) ─── */
const kpiData = [
  { label: "Empleados Activos", value: "70", icon: Users, color: "text-blue-600", bg: "bg-blue-50", trend: "+2 este mes", trendUp: true },
  { label: "Asistencia Hoy", value: "94.3%", icon: UserCheck, color: "text-emerald-600", bg: "bg-emerald-50", trend: "+1.2% vs ayer", trendUp: true },
  { label: "Tardanzas Hoy", value: "14", icon: Clock, color: "text-amber-600", bg: "bg-amber-50", trend: "+3 vs ayer", trendUp: false },
  { label: "Ausentes Hoy", value: "4", icon: UserMinus, color: "text-rose-600", bg: "bg-rose-50", trend: "-1 vs ayer", trendUp: true },
]

/* ─── Datos del gráfico por período ─── */
const chartDataByPeriod = {
  diario: [
    { periodo: "06:00", temprano: 12, tardanza: 0, falta: 0 },
    { periodo: "07:00", temprano: 28, tardanza: 2, falta: 0 },
    { periodo: "08:00", temprano: 42, tardanza: 8, falta: 1 },
    { periodo: "09:00", temprano: 48, tardanza: 14, falta: 3 },
    { periodo: "10:00", temprano: 50, tardanza: 15, falta: 4 },
    { periodo: "11:00", temprano: 51, tardanza: 15, falta: 4 },
    { periodo: "12:00", temprano: 52, tardanza: 14, falta: 4 },
  ],
  semanal: [
    { periodo: "Lun", temprano: 58, tardanza: 8, falta: 4 },
    { periodo: "Mar", temprano: 62, tardanza: 5, falta: 3 },
    { periodo: "Mié", temprano: 54, tardanza: 12, falta: 4 },
    { periodo: "Jue", temprano: 60, tardanza: 7, falta: 3 },
    { periodo: "Vie", temprano: 57, tardanza: 9, falta: 4 },
    { periodo: "Sáb", temprano: 44, tardanza: 3, falta: 13 },
    { periodo: "Hoy", temprano: 52, tardanza: 14, falta: 4 },
  ],
  mensual: [
    { periodo: "Sem 1", temprano: 240, tardanza: 32, falta: 8 },
    { periodo: "Sem 2", temprano: 255, tardanza: 28, falta: 12 },
    { periodo: "Sem 3", temprano: 248, tardanza: 35, falta: 10 },
    { periodo: "Sem 4", temprano: 260, tardanza: 22, falta: 7 },
  ],
}

type Period = keyof typeof chartDataByPeriod

const chartConfig = {
  temprano: { label: "Temprano", color: "#12b880ff" },
  tardanza: { label: "Tardanza", color: "#f59e0b" },
  falta:    { label: "Falta",    color: "#ef4444" },
} satisfies ChartConfig

/* ─── Componente del gráfico ─── */
function AttendanceChart({ isLoading, currentTime }: { isLoading: boolean; currentTime: Date }) {
  const [period, setPeriod] = useState<Period>("semanal")

  const periodLabels: Record<Period, string> = {
    diario:  "Hoy",
    semanal: "Últimos 7 días",
    mensual: currentTime.toLocaleDateString("es-PE", { month: "long", year: "numeric" }),
  }

  return (
    <Card className="border-none shadow-xl rounded-md overflow-hidden">
      <CardHeader className="pb-2 pt-5 px-6">
        <div className="flex flex-wrap justify-between items-center gap-3">
          <div>
            <CardTitle className="text-lg font-bold text-slate-800 uppercase tracking-tight flex items-center gap-2">
              <BarChart3 size={20} className="text-[#0061bd]" />
              Estadísticas de Asistencia
            </CardTitle>
            <p className="text-[10px] text-slate-400 font-bold mt-0.5">{periodLabels[period]}</p>
          </div>
          {/* Tabs de período */}
          <div className="flex items-center gap-1 bg-slate-100 rounded-md p-1">
            {(["diario", "semanal", "mensual"] as Period[]).map((p) => (
              <button
                key={p}
                onClick={() => setPeriod(p)}
                className={`px-3 py-1 rounded text-[10px] font-black uppercase tracking-wide transition-all ${
                  period === p
                    ? "bg-white text-[#004a99] shadow-sm"
                    : "text-slate-400 hover:text-slate-600"
                }`}
              >
                {p === "diario" ? "Diario" : p === "semanal" ? "Semanal" : "Mensual"}
              </button>
            ))}
          </div>
        </div>
      </CardHeader>
      <CardContent className="px-2 pb-4">
        {isLoading ? (
          <Skeleton className="h-48 w-full rounded-md" />
        ) : (
          <ChartContainer config={chartConfig} className="h-52 w-full">
            <AreaChart data={chartDataByPeriod[period]} margin={{ top: 6, right: 16, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="fillTemprano" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#0061bd" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#0061bd" stopOpacity={0.02} />
                </linearGradient>
                <linearGradient id="fillTardanza" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#f59e0b" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.02} />
                </linearGradient>
                <linearGradient id="fillFalta" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#ef4444" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#ef4444" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} stroke="#f1f5f9" />
              <XAxis
                dataKey="periodo"
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 9, fontWeight: 700, fill: "#94a3b8", fontFamily: "Inter" }}
                tickMargin={8}
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 9, fontWeight: 700, fill: "#94a3b8", fontFamily: "Inter" }}
              />
              <ChartTooltip
                cursor={{ stroke: "#e2e8f0", strokeWidth: 1 }}
                content={<ChartTooltipContent indicator="dot" />}
              />
              <ChartLegend content={<ChartLegendContent />} />
              <Area dataKey="temprano" type="natural" fill="url(#fillTemprano)" stroke="#0061bd" strokeWidth={2} dot={false} />
              <Area dataKey="tardanza" type="natural" fill="url(#fillTardanza)" stroke="#f59e0b" strokeWidth={2} dot={false} />
              <Area dataKey="falta"    type="natural" fill="url(#fillFalta)"    stroke="#ef4444" strokeWidth={2} dot={false} />
            </AreaChart>
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  )
}

const recentActivity = [
  { id: "29481", nombre: "Ana Martínez", estado: "Puntual", hora: "08:00 AM", area: "Ventas" },
  { id: "30122", nombre: "Roberto Pérez", estado: "Tardanza", hora: "08:14 AM", area: "Marketing" },
  { id: "28554", nombre: "Lucia Castro", estado: "Ausente", hora: "--:--", area: "IT" },
  { id: "31099", nombre: "Jorge García", estado: "Puntual", hora: "07:55 AM", area: "RH" },
  { id: "29881", nombre: "Sofia Vega", estado: "Tardanza", hora: "08:06 AM", area: "Logística" },
]

const topRanking = [
  { pos: 1, nombre: "Elena Rodríguez", valor: 42, area: "Ventas Directas", pct: 98 },
  { pos: 2, nombre: "Marcos Silva", valor: 41, area: "Cuentas Clave", pct: 96 },
  { pos: 3, nombre: "Ana Belén", valor: 40, area: "Ventas Directas", pct: 94 },
  { pos: 4, nombre: "Carlos Ruiz", valor: 38, area: "Ventas", pct: 91 },
  { pos: 5, nombre: "Sandra Ruiz", valor: 36, area: "Cuentas Clave", pct: 88 },
]


/* ─── Helper de colores de estado ─── */
function estadoBadge(estado: string) {
  if (estado === "Puntual") return "bg-emerald-100/70 text-emerald-700 border-emerald-200"
  if (estado === "Tardanza") return "bg-amber-100/70 text-amber-700 border-amber-200"
  return "bg-rose-100/70 text-rose-700 border-rose-200"
}

/* ─── Componente principal ─── */
export function AdminDashboard() {
  const [isLoading, setIsLoading] = useState(true)
  const [activeAction, setActiveAction] = useState<string | null>(null)
  const [currentTime, setCurrentTime] = useState(new Date())

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 900)
    const clock = setInterval(() => setCurrentTime(new Date()), 1000)
    return () => { clearTimeout(timer); clearInterval(clock) }
  }, [])

  const formattedTime = currentTime.toLocaleTimeString("es-PE", { hour: "2-digit", minute: "2-digit", hour12: true })
  const formattedDate = currentTime.toLocaleDateString("es-PE", { weekday: "long", day: "numeric", month: "long", year: "numeric" })

  const handleAction = (action: string) => {
    setActiveAction(action)
    setTimeout(() => setActiveAction(null), 1500)
  }

  return (
    <div className="w-full min-h-full p-5 md:p-8 space-y-6 font-inter">

      {/* ── HEADER ── */}
      <header className="flex flex-wrap justify-between items-start gap-4">
        <div className="space-y-1">
          <h1 className="text-3xl font-black tracking-tighter uppercase text-[#004a99] leading-none">
            Control de Asistencia
          </h1>
          <p className="text-sm text-slate-500 font-medium">
            Panel de administración — <span className="font-black text-[#0061bd]">Keneth David</span>
          </p>
        </div>
        <div className="text-right">
          <p className="text-3xl font-black text-[#004a99] leading-none tabular-nums">{formattedTime}</p>
          <p className="text-[11px] font-bold text-black mt-1 capitalize">{formattedDate}</p>
        </div>
      </header>

      <Separator className="bg-slate-200" />

      {/* ── KPI CARDS ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {isLoading
          ? Array.from({ length: 4 }).map((_, i) => (
              <Card key={i} className="border-none shadow-lg rounded-md">
                <CardContent className="p-5 space-y-3">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-10 w-16" />
                  <Skeleton className="h-3 w-20" />
                </CardContent>
              </Card>
            ))
          : kpiData.map((kpi, i) => (
              <Card key={i} className="border-none shadow-lg rounded-md hover:shadow-xl transition-all hover:-translate-y-0.5 group">
                <CardContent className="p-5">
                  <div className="flex justify-between items-start mb-3">
                    <span className="text-sm font-semibold text-slate-500 uppercase tracking-wider leading-none">{kpi.label}</span>
                    <div className={`p-2 rounded-xl ${kpi.bg} transition-transform group-hover:scale-110`}>
                      <kpi.icon size={16} className={kpi.color} />
                    </div>
                  </div>
                  <p className="text-4xl font-black text-slate-800 tracking-tighter leading-none mb-2">{kpi.value}</p>
                  <div className={`flex items-center gap-1 text-[10px] font-black uppercase ${kpi.trendUp ? "text-emerald-500" : "text-rose-500"}`}>
                    {kpi.trendUp ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
                    {kpi.trend}
                  </div>
                </CardContent>
              </Card>
            ))
        }
      </div>

      {/* ── GRÁFICO ── */}
      <AttendanceChart isLoading={isLoading} currentTime={currentTime} />

      {/* ── TABLA DE ACTIVIDAD RECIENTE + RANKING ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Actividad reciente */}
        <Card className="lg:col-span-2 border-none shadow-xl rounded-md overflow-hidden">
          <CardHeader className="pb-3 pt-6 px-6 flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-lg font-bold text-slate-800 uppercase tracking-tight flex items-center gap-2">
                <Activity size={20} className="text-[#0061bd]" />
                Registros Recientes
              </CardTitle>
              <p className="text-xs text-slate-500 font-semibold mt-1">Últimos ingresos del día</p>
            </div>
            <Button variant="outline" size="sm" className="h-7 text-[9px] font-black uppercase border-slate-200 text-slate-500 hover:bg-[#004a99] hover:text-white hover:border-[#004a99] transition-colors rounded-lg">
              Ver todo
            </Button>
          </CardHeader>
          <CardContent className="p-0">
            <table className="w-full">
              <thead className="bg-slate-50/80 border-y border-slate-100">
                <tr className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  <th className="px-6 py-3 text-left">Empleado</th>
                  <th className="px-4 py-3 text-center">Estado</th>
                  <th className="px-4 py-3 text-center">Hora</th>
                  <th className="px-4 py-3 text-right">Área</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {isLoading
                  ? Array.from({ length: 4 }).map((_, i) => (
                      <tr key={i}>
                        <td className="px-6 py-3"><div className="flex items-center gap-3"><Skeleton className="h-8 w-8 rounded-full" /><Skeleton className="h-4 w-32" /></div></td>
                        <td className="px-4 py-3"><Skeleton className="h-5 w-16 mx-auto rounded-full" /></td>
                        <td className="px-4 py-3"><Skeleton className="h-4 w-16 mx-auto" /></td>
                        <td className="px-4 py-3"><Skeleton className="h-4 w-16 ml-auto" /></td>
                      </tr>
                    ))
                  : recentActivity.map((r, i) => (
                      <tr key={i} className="hover:bg-slate-50/80 transition-colors group">
                        <td className="px-6 py-3">
                          <div className="flex items-center gap-3">
                            <Avatar className="h-8 w-8 border border-slate-100 shadow-sm">
                              <AvatarFallback className="text-xs font-bold bg-gradient-to-br from-[#004a99]/10 to-[#0061bd]/10 text-[#004a99]">
                                {r.nombre.split(" ").map(n => n[0]).join("").slice(0, 2)}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="text-sm font-semibold text-slate-800">{r.nombre}</p>
                              <p className="text-xs font-medium text-slate-500 uppercase">ID: {r.id}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-center">
                          <Badge className={`text-[10px] font-bold border rounded-full px-3 py-0.5 uppercase tracking-wide ${estadoBadge(r.estado)}`}>
                            {r.estado}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-center text-xs font-semibold text-slate-600 tabular-nums">{r.hora}</td>
                        <td className="px-4 py-3 text-right text-xs font-semibold text-slate-500 uppercase">{r.area}</td>
                      </tr>
                    ))
                }
              </tbody>
            </table>
          </CardContent>
        </Card>

        {/* Top 5 Ranking */}
        <Card className="border-none shadow-xl rounded-md overflow-hidden">
          <CardHeader className="bg-gradient-to-b from-[#004a99]/5 to-transparent pb-3 pt-6 px-6">
            <CardTitle className="text-lg font-bold text-slate-800 uppercase tracking-tight flex items-center gap-2">
              <TrendingUp size={20} className="text-amber-500" />
              Top 5 del Mes
            </CardTitle>
            <p className="text-xs text-slate-500 font-semibold mt-1">Mejores vendedores</p>
          </CardHeader>
          <CardContent className="px-4 pb-5 pt-2 space-y-2">
            {isLoading
              ? Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-16 w-full rounded-2xl" />)
              : topRanking.map((r) => (
                  <div key={r.pos} className={`flex items-center gap-3 p-3 rounded-2xl border transition-all hover:shadow-md hover:-translate-y-0.5 ${r.pos === 1 ? "bg-gradient-to-r from-amber-50 to-yellow-50 border-amber-200" : "bg-slate-50 border-slate-100"}`}>
                    <div className={`h-9 w-9 rounded-xl flex items-center justify-center font-bold text-base shrink-0 shadow-sm ${r.pos === 1 ? "bg-amber-400 text-white" : r.pos === 2 ? "bg-slate-300 text-slate-700" : r.pos === 3 ? "bg-amber-700/60 text-white" : "bg-slate-100 text-slate-500"}`}>
                      {r.pos}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-slate-800 uppercase truncate">{r.nombre}</p>
                      <div className="mt-1 h-1 bg-slate-200 rounded-full overflow-hidden">
                        <div className={`h-full rounded-full transition-all duration-700 ${r.pos === 1 ? "bg-amber-400" : "bg-[#0061bd]"}`} style={{ width: `${r.pct}%` }} />
                      </div>
                    </div>
                    <span className={`text-xl font-bold shrink-0 tabular-nums ${r.pos === 1 ? "text-amber-500" : "text-[#004a99]"}`}>{r.valor}</span>
                  </div>
                ))
            }
          </CardContent>
        </Card>
      </div>

      {/* ── ACCESOS RÁPIDOS ── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pb-8">
        {[
          { label: "Reporte Diario", icon: Calendar, href: "/asistencia", color: "bg-[#0b61ab]" },
          { label: "Historial", icon: BarChart3, href: "/estadisticas", color: "bg-[#9120c8]" },
          { label: "Documentos", icon: FileText, href: "/documentos", color: "bg-[#0a864a]" },
          { label: "Honorarios", icon: Receipt, href: "/honorarios", color: "bg-[#e57200]" },
        ].map(({ label, icon: Icon, href, color }) => (
          <a
            key={label}
            href={href}
            className={`flex items-center gap-3 p-5 ${color} rounded-md text-white shadow-sm hover:opacity-90 hover:-translate-y-0.5 transition-all group`}
          >
            <div className="p-2.5 bg-white/10 rounded-xl group-hover:bg-white/20 transition-colors">
              <Icon size={20} className="text-white/90" />
            </div>
            <span className="text-sm font-bold uppercase tracking-wide leading-tight">{label}</span>
            <ArrowUpRight size={14} className="ml-auto opacity-50 group-hover:opacity-100 transition-opacity" />
          </a>
        ))}
      </div>

    </div>
  )
}