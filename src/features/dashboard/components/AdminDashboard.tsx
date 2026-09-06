// src/features/dashboard/components/AdminDashboard.tsx
"use client";
import * as React from "react";
import {
  Users,
  UserCheck,
  Clock,
  UserMinus,
  TrendingUp,
  BarChart3,
  Activity,
  Calendar,
  ArrowUpRight,
  ArrowDownRight,
  FileText,
  Receipt,
  ClipboardCheck,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { useClock } from "@/features/dashboard/hooks/useClock";
import { useAdminDashboard } from "../hooks/useAdminDashboard";
import { AttendanceChart } from "./AttendanceChart";

function estadoBadge(estado: string) {
  if (estado === "Puntual")
    return "bg-emerald-100/70 text-emerald-700 border-emerald-200";
  if (estado === "Tardanza")
    return "bg-amber-100/70 text-amber-700 border-amber-200";
  return "bg-rose-100/70 text-rose-700 border-rose-200";
}

export function AdminDashboard() {
  const { currentTime, formattedTime, formattedDate } = useClock();
  const {
    period,
    setPeriod,
    kpisHoy,
    serie,
    registrosRecientes,
    top5Mes,
    loading,
    desgloseHoy,
  } = useAdminDashboard();

  const kpiData = kpisHoy
    ? [
      {
        label: "Empleados Activos",
        value: kpisHoy.empleadosActivos,
        icon: Users,
        color: "text-blue-600",
        bg: "bg-blue-50",
        trend: "+2 este mes",
        trendUp: true,
      },
      {
        label: "Asistencia Hoy",
        value: `${kpisHoy.asistenciaPorcentaje}%`,
        icon: UserCheck,
        color: "text-emerald-600",
        bg: "bg-emerald-50",
        trend: "+1.2% vs ayer",
        trendUp: true,
      },
      {
        label: "Tardanzas Hoy",
        value: kpisHoy.tardanzas,
        icon: Clock,
        color: "text-amber-600",
        bg: "bg-amber-50",
        trend: "-3 vs ayer",
        trendUp: false,
      },
      {
        label: "Ausentes Hoy",
        value: kpisHoy.ausentes,
        icon: UserMinus,
        color: "text-rose-600",
        bg: "bg-rose-50",
        trend: "Estable",
        trendUp: false,
      },
    ]
    : [];

  return (
    <div className="w-full min-h-full p-5 md:p-8 space-y-6 font-inter">
      {/* HEADER */}
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-md border border-slate-200 bg-white px-5 py-4 text-left shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex min-w-0 items-center gap-4 text-left">
          <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-md bg-[#004a99] text-white shadow-sm md:flex">
            <ClipboardCheck size={22} />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] font-black uppercase tracking-[0.22em] text-[#0061bd]">
              Control operativo
            </p>
            <h1 className="mt-1 truncate text-2xl font-black uppercase leading-none text-[#004a99] md:text-3xl">
              Control de Asistencia
            </h1>
            <p className="mt-1 text-sm font-medium text-slate-500">
              Panel de administración
            </p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-2xl font-black leading-none text-[#004a99] tabular-nums md:text-3xl">
            {formattedTime}
          </p>
          <p className="mt-1 text-[11px] font-bold capitalize text-slate-500 dark:text-slate-300">
            {formattedDate}
          </p>
        </div>
      </header>

      <Separator className="bg-slate-200" />

      {/* KPI CARDS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {loading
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
            <Card
              key={i}
              className="border-none shadow-lg rounded-md hover:shadow-xl transition-all hover:-translate-y-0.5 group"
            >
              <CardContent className="p-5">
                <div className="flex justify-between items-start mb-3">
                  <span className="text-sm font-semibold text-slate-500 uppercase tracking-wider leading-none">
                    {kpi.label}
                  </span>
                  <div
                    className={`p-2 rounded-xl ${kpi.bg} transition-transform group-hover:scale-110`}
                  >
                    <kpi.icon size={16} className={kpi.color} />
                  </div>
                </div>
                <p className="text-4xl font-black text-slate-800 tracking-tighter leading-none mb-2">
                  {kpi.value}
                </p>
                <div
                  className={`flex items-center gap-1 text-[10px] font-black uppercase ${kpi.trendUp ? "text-emerald-500" : "text-rose-500"}`}
                >
                  {kpi.trendUp ? (
                    <ArrowUpRight size={12} />
                  ) : (
                    <ArrowDownRight size={12} />
                  )}
                  {kpi.trend}
                </div>
              </CardContent>
            </Card>
          ))}
      </div>

      {/* GRÁFICO */}
      <AttendanceChart
        isLoading={loading}
        currentTime={currentTime}
        period={period}
        setPeriod={setPeriod}
        serie={serie}
        desgloseHoy={desgloseHoy}
      />

      {/* TABLA DE ACTIVIDAD RECIENTE + RANKING */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Actividad reciente */}
        <Card className="lg:col-span-2 border-none shadow-xl rounded-md overflow-hidden">
          <CardHeader className="pb-3 pt-6 px-6 flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-lg font-bold text-slate-800 uppercase tracking-tight flex items-center gap-2">
                <Activity size={20} className="text-[#0061bd]" />
                Registros Recientes
              </CardTitle>
              <p className="text-xs text-slate-500 font-semibold mt-1">
                Últimos ingresos del día
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="h-7 text-[9px] font-black uppercase border-slate-200 text-slate-500 hover:bg-[#004a99] hover:text-white hover:border-[#004a99] transition-colors rounded-lg"
            >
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
                {loading ? (
                  Array.from({ length: 4 }).map((_, i) => (
                    <tr key={i}>
                      <td className="px-6 py-3">
                        <div className="flex items-center gap-3">
                          <Skeleton className="h-8 w-8 rounded-full" />
                          <Skeleton className="h-4 w-32" />
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <Skeleton className="h-5 w-16 mx-auto rounded-full" />
                      </td>
                      <td className="px-4 py-3">
                        <Skeleton className="h-4 w-16 mx-auto" />
                      </td>
                      <td className="px-4 py-3">
                        <Skeleton className="h-4 w-16 ml-auto" />
                      </td>
                    </tr>
                  ))
                ) : registrosRecientes.length === 0 ? (
                  /* 🕳️ ESTADO VACÍO */
                  <tr>
                    <td colSpan={4} className="px-6 py-14 text-center">
                      <div className="flex flex-col items-center gap-2">
                        <Activity size={30} className="text-slate-300" />
                        <p className="text-sm font-black uppercase tracking-widest text-slate-400">
                          No hay registros por el momento
                        </p>
                        <p className="text-xs font-medium text-slate-400/80">
                          Cuando los empleados marquen su ingreso, aparecerán aquí.
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  registrosRecientes.map((r, i) => (
                    <tr
                      key={i}
                      className="hover:bg-slate-50/80 transition-colors group"
                    >
                      <td className="px-6 py-3">
                        <div className="flex items-center gap-3">
                          <Avatar className="h-8 w-8 border border-slate-100 shadow-sm">
                            <AvatarFallback className="text-xs font-bold bg-gradient-to-br from-[#004a99]/10 to-[#0061bd]/10 text-[#004a99]">
                              {r.nombre
                                .split(" ")
                                .map((n) => n[0])
                                .join("")
                                .slice(0, 2)}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="text-sm font-semibold text-slate-800">
                              {r.nombre}
                            </p>
                            <p className="text-xs font-medium text-slate-500 uppercase">
                              ID: {r.id}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <Badge
                          className={`text-[10px] font-bold border rounded-full px-3 py-0.5 uppercase tracking-wide ${estadoBadge(r.estado)}`}
                        >
                          {r.estado}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-center text-xs font-semibold text-slate-600 tabular-nums">
                        {r.hora ?? "--:--"}
                      </td>
                      <td className="px-4 py-3 text-right text-xs font-semibold text-slate-500 uppercase">
                        {r.area}
                      </td>
                    </tr>
                  ))
                )}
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
            <p className="text-xs text-slate-500 font-semibold mt-1">
              Mejores Asistencias
            </p>
          </CardHeader>
          <CardContent className="px-4 pb-5 pt-2 space-y-2">
            {loading
              ? Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-16 w-full rounded-2xl" />
              ))
              : top5Mes.map((r) => (
                <div
                  key={r.pos}
                  className={`flex items-center gap-3 p-3 rounded-2xl border transition-all hover:shadow-md hover:-translate-y-0.5 ${r.pos === 1 ? "bg-gradient-to-r from-amber-50 to-yellow-50 border-amber-200" : "bg-slate-50 border-slate-100"}`}
                >
                  <div
                    className={`h-9 w-9 rounded-xl flex items-center justify-center font-bold text-base shrink-0 shadow-sm ${r.pos === 1 ? "bg-amber-400 text-white" : r.pos === 2 ? "bg-slate-300 text-slate-700" : r.pos === 3 ? "bg-amber-700/60 text-white" : "bg-slate-100 text-slate-500"}`}
                  >
                    {r.pos}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-slate-800 uppercase truncate">
                      {r.nombre}
                    </p>
                    <p className="text-xs font-bold text-slate-500">
                      {r.porcentaje}% puntualidad
                    </p>
                  </div>
                </div>
              ))}
          </CardContent>
        </Card>
      </div>

      {/* ACCESOS RÁPIDOS */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pb-8">
        {[
          {
            label: "Reporte Diario",
            icon: Calendar,
            href: "/asistencia",
            color: "bg-[#0b61ab]",
          },
          {
            label: "Historial",
            icon: BarChart3,
            href: "/estadisticas",
            color: "bg-[#9120c8]",
          },
          {
            label: "Documentos",
            icon: FileText,
            href: "/documentos",
            color: "bg-[#0a864a]",
          },
          {
            label: "Honorarios",
            icon: Receipt,
            href: "/honorarios",
            color: "bg-[#e57200]",
          },
        ].map(({ label, icon: Icon, href, color }) => (
          <a
            key={label}
            href={href}
            className={`flex items-center gap-3 p-5 ${color} rounded-md text-white shadow-sm hover:opacity-90 hover:-translate-y-0.5 transition-all group`}
          >
            <div className="p-2.5 bg-white/10 rounded-xl group-hover:bg-white/20 transition-colors">
              <Icon size={20} className="text-white/90" />
            </div>
            <span className="text-sm font-bold uppercase tracking-wide leading-tight">
              {label}
            </span>
            <ArrowUpRight
              size={14}
              className="ml-auto opacity-50 group-hover:opacity-100 transition-opacity"
            />
          </a>
        ))}
      </div>
    </div>
  );
}
