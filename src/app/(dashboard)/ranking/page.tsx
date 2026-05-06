"use client"
import * as React from "react"
import { useState, useEffect } from "react"
import {
  Trophy, Star, Crown, Flame, Sparkles, TrendingUp, Users, DollarSign,
  Medal, Filter, Search, ChevronDown, ArrowUpRight
} from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"

/* ─── Datos ─── */
const asistenciaRanking = [
  { pos: 1, nombre: "Carlos Ruiz", valor: "100%", area: "Ventas", pct: 100, avatar: "CR" },
  { pos: 2, nombre: "Ana Belén", valor: "98%", area: "Marketing", pct: 98, avatar: "AB" },
  { pos: 3, nombre: "Luis Sosa", valor: "97%", area: "IT", pct: 97, avatar: "LS" },
  { pos: 4, nombre: "Marta Gómez", valor: "95%", area: "RH", pct: 95, avatar: "MG" },
  { pos: 5, nombre: "Jorge Rivas", valor: "94%", area: "Logística", pct: 94, avatar: "JR" },
  { pos: 6, nombre: "Elena Sanz", valor: "93%", area: "Ventas", pct: 93, avatar: "ES" },
  { pos: 7, nombre: "Pedro Torres", valor: "91%", area: "IT", pct: 91, avatar: "PT" },
  { pos: 8, nombre: "Sofía Méndez", valor: "90%", area: "Marketing", pct: 90, avatar: "SM" },
]

const ventasRanking = [
  { pos: 1, nombre: "Roberto Díaz", valor: "$12,450", area: "Ventas Directas", pct: 100, avatar: "RD" },
  { pos: 2, nombre: "Sandra Ruiz", valor: "$10,200", area: "Cuentas Clave", pct: 82, avatar: "SR" },
  { pos: 3, nombre: "Mateo López", valor: "$9,850", area: "Ventas Directas", pct: 79, avatar: "ML" },
  { pos: 4, nombre: "Lucía Marín", valor: "$8,200", area: "Marketing", pct: 66, avatar: "LM" },
  { pos: 5, nombre: "Daniel G.", valor: "$7,400", area: "Ventas Directas", pct: 59, avatar: "DG" },
  { pos: 6, nombre: "Julia Chen", valor: "$6,900", area: "Cuentas Clave", pct: 55, avatar: "JC" },
  { pos: 7, nombre: "Camila Vega", valor: "$6,100", area: "Ventas", pct: 49, avatar: "CV" },
  { pos: 8, nombre: "Andrés Mora", valor: "$5,500", area: "Cuentas Clave", pct: 44, avatar: "AM" },
]

/* ─── Podio ─── */
function PodioCard({
  pos, nombre, valor, avatar, color, height, crown = false
}: {
  pos: number; nombre: string; valor: string; avatar: string; color: string; height: string; crown?: boolean
}) {
  return (
    <div className="flex flex-col items-center gap-2 group relative">
      {/* Tooltip Hover (Información extra) */}
      <div className="absolute -top-12 opacity-0 group-hover:opacity-100 transition-all duration-300 pointer-events-none z-20 flex flex-col items-center">
        <div className="bg-white/90 backdrop-blur-sm text-[#004a99] text-[10px] font-black px-3 py-1 rounded-md shadow-xl border border-white/50 uppercase tracking-widest whitespace-nowrap">
          {pos === 1 ? "¡Líder!" : "Destacado"}
        </div>
        <div className="w-2 h-2 bg-white/90 rotate-45 -mt-1 shadow-xl"></div>
      </div>

      {/* Corona / Medalla */}
      <div className={`relative transition-transform duration-500 ease-out group-hover:-translate-y-4 group-hover:scale-110 z-10`}>
        {crown && (
          <div className="absolute -top-6 left-1/2 -translate-x-1/2 animate-bounce z-20">
            <Crown size={24} className="text-yellow-300 drop-shadow-[0_0_8px_rgba(253,224,71,0.8)]" />
          </div>
        )}
        {/* Avatar */}
        <div className={`relative rounded-full border-4 ${color} shadow-2xl transition-all duration-500 group-hover:shadow-[0_0_30px_rgba(250,204,21,0.5)]`}
          style={{ padding: "3px" }}>
          <Avatar className="h-16 w-16">
            <AvatarFallback className={`text-lg font-black ${pos === 1 ? "bg-gradient-to-br from-yellow-400 to-amber-500 text-white" : pos === 2 ? "bg-gradient-to-br from-slate-300 to-slate-400 text-white" : "bg-gradient-to-br from-amber-600 to-amber-700 text-white"}`}>
              {avatar}
            </AvatarFallback>
          </Avatar>
          {/* Número de posición */}
          <div className={`absolute -bottom-1 -right-1 h-6 w-6 rounded-full flex items-center justify-center text-[10px] font-black shadow-md
            ${pos === 1 ? "bg-yellow-400 text-white" : pos === 2 ? "bg-slate-400 text-white" : "bg-amber-700 text-white"}`}>
            {pos}
          </div>
        </div>
      </div>

      {/* Nombre */}
      <div className="text-center">
        <p className="text-[11px] font-black text-white uppercase leading-tight drop-shadow">{nombre}</p>
        <p className={`text-sm font-black mt-0.5 tabular-nums drop-shadow
          ${pos === 1 ? "text-yellow-300" : pos === 2 ? "text-slate-300" : "text-amber-400"}`}>
          {valor}
        </p>
      </div>

      {/* Plataforma del podio */}
      <div className={`w-28 ${height} rounded-t-2xl flex flex-col items-center justify-center shadow-2xl border-t-2
        ${pos === 1 ? "bg-gradient-to-b from-yellow-400 to-amber-500 border-yellow-300" : pos === 2 ? "bg-gradient-to-b from-slate-300 to-slate-400 border-slate-200" : "bg-gradient-to-b from-amber-600 to-amber-700 border-amber-500"}`}>
        <Trophy size={24} className={`${pos === 1 ? "text-white drop-shadow-lg" : "text-white/70"}`} />
        <span className="text-white font-black text-xl mt-1">#{pos}</span>
      </div>
    </div>
  )
}

/* ─── Tabla de ranking ─── */
function RankingTable({
  data, tipo
}: {
  data: typeof asistenciaRanking; tipo: "asistencia" | "ventas"
}) {
  const [search, setSearch] = useState("")
  const [areaFilter, setAreaFilter] = useState("todas")

  const areas = ["todas", ...Array.from(new Set(data.map(d => d.area)))]

  const filtered = data.filter(item => {
    const matchSearch = item.nombre.toLowerCase().includes(search.toLowerCase())
    const matchArea = areaFilter === "todas" || item.area === areaFilter
    return matchSearch && matchArea
  })

  return (
    <div className="space-y-3">
      {/* Filtros */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <Input
            placeholder="Buscar empleado..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="pl-11 h-10 text-[13px] bg-white/90 border-none shadow-md rounded-xl font-medium placeholder:text-slate-400"
          />
        </div>
        <Select value={areaFilter} onValueChange={setAreaFilter}>
          <SelectTrigger className="w-[140px] h-8 text-[10px] font-black bg-white/90 border-none shadow-md rounded-xl uppercase">
            <Filter size={12} className="mr-1 text-slate-400" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="rounded-xl border-none shadow-xl">
            {areas.map(a => (
              <SelectItem key={a} value={a} className="text-[11px] font-bold uppercase">
                {a === "todas" ? "Todas las Áreas" : a}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Tabla */}
      <Card className="bg-white border-none shadow-xl rounded-2xl overflow-hidden">
        <table className="w-full">
          <thead className="bg-slate-50/80 border-b border-slate-100">
            <tr className="text-[11px] font-black text-slate-500 uppercase tracking-tight">
              <th className="px-4 py-3 text-center w-12">#</th>
              <th className="px-3 py-3 text-left">Nombre</th>
              <th className="px-3 py-3 text-center">Valor</th>
              <th className="px-3 py-3 text-center hidden md:table-cell">Área</th>
              <th className="px-4 py-3 text-right hidden sm:table-cell">Progreso</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-8 text-center text-[11px] font-bold text-slate-400 uppercase">
                  No se encontraron resultados
                </td>
              </tr>
            ) : filtered.map((item) => (
              <tr key={item.pos} className="hover:bg-slate-50 transition-all group">
                <td className="px-4 py-3 text-center">
                  <div className={`h-7 w-7 rounded-lg mx-auto flex items-center justify-center font-black text-[11px] shadow-sm
                    ${item.pos === 1 ? "bg-yellow-400 text-white drop-shadow-md" : item.pos === 2 ? "bg-slate-300 text-slate-800" : item.pos === 3 ? "bg-amber-600 text-white" : "bg-slate-100 text-slate-400"}`}>
                    {item.pos}
                  </div>
                </td>
                <td className="px-3 py-3">
                  <div className="flex items-center gap-2.5">
                    <Avatar className="h-8 w-8 border border-slate-100">
                      <AvatarFallback className="text-[10px] font-black bg-slate-100 text-slate-500">{item.avatar}</AvatarFallback>
                    </Avatar>
                    <span className="text-[13px] font-black text-slate-900 tracking-tight">{item.nombre}</span>
                  </div>
                </td>
                <td className="px-3 py-3 text-center">
                  <span className={`text-[14px] font-black tabular-nums tracking-tight ${tipo === "ventas" ? "text-emerald-600" : "text-amber-600"}`}>
                    {item.valor}
                  </span>
                </td>
                <td className="px-3 py-3 text-center hidden md:table-cell">
                  <Badge className="text-[10px] font-black bg-slate-100 text-slate-600 border-none uppercase px-2 py-0.5 tracking-tight">{item.area}</Badge>
                </td>
                <td className="px-4 py-3 hidden sm:table-cell">
                  <div className="flex items-center gap-2 justify-end">
                    <Progress value={item.pct} className="h-2 w-24 bg-slate-100" indicatorClassName="bg-amber-500" />
                    <span className="text-[11px] font-black text-slate-500 tabular-nums w-8 text-right tracking-tight">{item.pct}%</span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  )
}

/* ─── Página principal ─── */
export default function RankingPage() {
  const [isLoading, setIsLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<"asistencia" | "ventas">("asistencia")
  const [currentTime, setCurrentTime] = useState(new Date())

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 700)
    const clock = setInterval(() => setCurrentTime(new Date()), 1000)
    return () => { clearTimeout(timer); clearInterval(clock) }
  }, [])

  const data = activeTab === "asistencia" ? asistenciaRanking : ventasRanking
  const top3 = data.slice(0, 3)

  return (
    <div className="relative min-h-full w-full px-4 md:px-8 py-8 font-inter space-y-6 z-0">

      {/* ── FONDO OLIMPO MAJESTUOSO ── */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-sky-900/40 via-[#004a99] to-slate-900 pointer-events-none -z-20 rounded-2xl" />
      <div className="absolute top-0 inset-x-0 h-64 bg-gradient-to-b from-yellow-300/10 to-transparent pointer-events-none -z-10 rounded-t-2xl" />
      <div className="absolute -top-24 -left-24 w-96 h-96 bg-sky-400/20 rounded-full blur-[100px] pointer-events-none -z-10" />
      <div className="absolute top-1/4 -right-24 w-96 h-96 bg-amber-500/10 rounded-full blur-[120px] pointer-events-none -z-10" />

      {/* Estrellas decorativas */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl -z-10">
        {[...Array(6)].map((_, i) => (
          <Sparkles key={i} size={12 + i * 4} className="absolute text-yellow-100/20 animate-pulse"
            style={{ top: `${10 + i * 15}%`, left: `${5 + i * 17}%`, animationDelay: `${i * 0.4}s` }} />
        ))}
      </div>

      {/* ── HEADER ── */}
      <header className="flex flex-wrap justify-between items-start gap-4 pb-4 border-b border-white/20">
        <div className="space-y-1">
          <h1 className="text-3xl font-black tracking-tighter uppercase text-[#004a99] leading-none">
            Ranking de Empleados
          </h1>
          <p className="text-sm text-slate-500 font-medium">
            Panel de Rendimiento — <span className="font-black text-[#0061bd]">Covisian</span>
          </p>
        </div>
        <div className="text-right">
          <p className="text-3xl font-black text-[#004a99] leading-none tabular-nums">
            {currentTime.toLocaleTimeString("es-PE", { hour: "2-digit", minute: "2-digit", hour12: true })}
          </p>
          <p className="text-[11px] font-bold text-black mt-1 capitalize">
            {currentTime.toLocaleDateString("es-PE", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
          </p>
        </div>
      </header>

      {/* ── TABS ── */}
      <div className="flex gap-2">
        {[
          { key: "asistencia", label: "Mejor Asistencia", icon: Users },
          { key: "ventas", label: "Mejores Ventas", icon: DollarSign },
        ].map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setActiveTab(key as "asistencia" | "ventas")}
            className={`flex items-center gap-2 px-6 h-10 rounded-xl font-black text-[11px] uppercase tracking-tight transition-all duration-300
              ${activeTab === key 
                ? "bg-white/60 backdrop-blur-md text-black shadow-[0_8px_32px_rgba(0,0,0,0.5)] border border-white/40 scale-105" 
                : "bg-black/20 backdrop-blur-sm text-white/50 hover:bg-black/30 hover:text-white"}`}
          >
            <Icon size={14} />
            {label}
          </button>
        ))}
      </div>

      {/* ── PODIO ── */}
      {isLoading ? (
        <div className="flex items-end justify-center gap-4 pt-6 pb-2">
          {[120, 160, 100].map((h, i) => (
            <Skeleton key={i} className="rounded-2xl bg-white/20" style={{ height: h, width: 112 }} />
          ))}
        </div>
      ) : (
        <div className="relative">
          {/* Efecto de brillo detrás del podio */}
          <div className="absolute inset-0 flex items-end justify-center pointer-events-none">
            <div className="w-96 h-32 bg-yellow-400/10 rounded-full blur-3xl" />
          </div>

          <div className="relative flex items-end justify-center gap-6 pt-8 pb-2">
            {/* 2° lugar (izquierda) */}
            <PodioCard
              pos={2}
              nombre={top3[1]?.nombre || ""}
              valor={top3[1]?.valor || ""}
              avatar={top3[1]?.avatar || ""}
              color="border-slate-300"
              height="h-28"
            />

            {/* 1° lugar (centro — más alto) */}
            <div className="relative">
              {/* Rayos de luz */}
              <div className="absolute inset-0 pointer-events-none">
                {[...Array(8)].map((_, i) => (
                  <div key={i} className="absolute top-1/2 left-1/2 w-0.5 bg-yellow-300/30 animate-ping"
                    style={{
                      height: "60px",
                      transformOrigin: "bottom center",
                      transform: `translate(-50%, -100%) rotate(${i * 45}deg)`,
                      animationDelay: `${i * 0.15}s`,
                      animationDuration: "2s"
                    }}
                  />
                ))}
              </div>
              <PodioCard
                pos={1}
                nombre={top3[0]?.nombre || ""}
                valor={top3[0]?.valor || ""}
                avatar={top3[0]?.avatar || ""}
                color="border-yellow-400"
                height="h-40"
                crown={true}
              />
            </div>

            {/* 3° lugar (derecha) */}
            <PodioCard
              pos={3}
              nombre={top3[2]?.nombre || ""}
              valor={top3[2]?.valor || ""}
              avatar={top3[2]?.avatar || ""}
              color="border-amber-600"
              height="h-20"
            />
          </div>

          {/* Base del podio */}
          <div className="h-3 bg-gradient-to-r from-transparent via-white/20 to-transparent rounded-full mx-8 shadow-md" />
        </div>
      )}

      {/* ── BANNER DE STATS ── */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "Promedio Asistencia", value: "94.2%", icon: Users, color: "from-blue-600 to-blue-800" },
          { label: "Ventas Totales", value: "$184.5k", icon: DollarSign, color: "from-emerald-600 to-emerald-800" },
          { label: "Meta Mensual", value: "82%", icon: TrendingUp, color: "from-purple-600 to-purple-800", bar: true },
        ].map((s, i) => (
          <div key={i} className="relative group bg-white rounded-2xl p-4 shadow-xl border border-slate-100 text-slate-900 overflow-hidden transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl">
            {/* Brillo dinámico en hover */}
            <div className="absolute inset-0 bg-gradient-to-br from-slate-50/0 via-slate-50/50 to-slate-50/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            
            <div className="flex items-center gap-2 mb-2 relative z-10">
              <s.icon size={16} className="text-[#004a99]/80" />
              <p className="text-[11px] font-black text-slate-500 uppercase tracking-tight">{s.label}</p>
            </div>
            <h4 className="text-2xl font-black leading-none tabular-nums text-black relative z-10">{s.value}</h4>
            {s.bar && (
              <div className="mt-2 h-1.5 bg-slate-100 rounded-full overflow-hidden relative z-10">
                <div className="h-full w-[82%] bg-gradient-to-r from-[#004a99] to-[#0061bd] rounded-full shadow-sm" />
              </div>
            )}
          </div>
        ))}
      </div>

      {/* ── TABLA CON FILTROS ── */}
      <div className="pb-8">
        <div className="flex items-center gap-2 px-1 mb-3">
          <Medal size={16} className="text-white/80" />
          <h4 className="text-[12px] font-black text-white uppercase tracking-wider">
            Tabla Completa — {activeTab === "asistencia" ? "Mejor Asistencia" : "Mejores Ventas"}
          </h4>
          <Badge className="bg-white/20 text-white border-none text-[9px] font-black uppercase px-2">
            {data.length} registros
          </Badge>
        </div>
        {isLoading ? (
          <div className="space-y-2">
            {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-12 w-full rounded-xl bg-white/20" />)}
          </div>
        ) : (
          <RankingTable data={data} tipo={activeTab} />
        )}
      </div>

    </div>
  )
}