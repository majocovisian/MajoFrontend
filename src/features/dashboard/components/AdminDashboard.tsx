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
  Calendar,
  ArrowUpRight,
  ArrowDownRight,
  FileText,
  Receipt,
  ClipboardCheck,
  Minus,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { useClock } from "@/features/dashboard/hooks/useClock";
import { useAdminDashboard } from "../hooks/useAdminDashboard";
import { AttendanceChart } from "./AttendanceChart";
import { RegistrosRecientes } from "./RegistrosRecientes";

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

  // Compara contra ayer. `masEsBueno`: subir es positivo (asistencia) o negativo (tardanzas/ausentes).
  const tendenciaVsAyer = (hoy: number, ayer: number, masEsBueno: boolean) => {
    const diff = hoy - ayer;
    if (diff === 0) return { trend: "Igual que ayer", dir: 0, bueno: null };
    return {
      trend: `${diff > 0 ? "+" : "-"}${Math.abs(diff)} vs ayer`,
      dir: diff,
      bueno: diff > 0 === masEsBueno,
    };
  };

  const tendActivos = kpisHoy
    ? kpisHoy.activosNuevosMes > 0
      ? { trend: `+${kpisHoy.activosNuevosMes} este mes`, dir: 1, bueno: true }
      : { trend: "Sin altas este mes", dir: 0, bueno: null }
    : null;

  const kpiData = kpisHoy
    ? [
      {
        label: "Empleados Activos",
        value: kpisHoy.empleadosActivos,
        icon: Users,
        color: "text-blue-600 dark:text-blue-300",
        bg: "bg-blue-50 dark:bg-blue-500/15",
        ...tendActivos!,
      },
      {
        label: "Asistencia Hoy",
        value: kpisHoy.presentes,
        icon: UserCheck,
        color: "text-emerald-600 dark:text-emerald-300",
        bg: "bg-emerald-50 dark:bg-emerald-500/15",
        ...tendenciaVsAyer(kpisHoy.presentes, kpisHoy.presentesAyer, true),
      },
      {
        label: "Tardanzas Hoy",
        value: kpisHoy.tardanzas,
        icon: Clock,
        color: "text-amber-600 dark:text-amber-300",
        bg: "bg-amber-50 dark:bg-amber-500/15",
        ...tendenciaVsAyer(kpisHoy.tardanzas, kpisHoy.tardanzasAyer, false),
      },
      {
        label: "Ausentes Hoy",
        value: kpisHoy.ausentes,
        icon: UserMinus,
        color: "text-rose-600 dark:text-rose-300",
        bg: "bg-rose-50 dark:bg-rose-500/15",
        ...tendenciaVsAyer(kpisHoy.ausentes, kpisHoy.ausentesAyer, false),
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
            <p className="text-[10px] font-black uppercase tracking-[0.22em] text-[#0061bd] dark:text-blue-300">
              Control operativo
            </p>
            <h1 className="mt-1 truncate text-2xl font-black uppercase leading-none text-[#004a99] md:text-3xl dark:text-white">
              Control de Asistencia
            </h1>
            <p className="mt-1 text-sm font-medium text-slate-500 dark:text-slate-300">
              Panel de administración
            </p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-2xl font-black leading-none text-[#004a99] tabular-nums md:text-3xl dark:text-white">
            {formattedTime}
          </p>
          <p className="mt-1 text-[11px] font-bold capitalize text-slate-500 dark:text-slate-300">
            {formattedDate}
          </p>
        </div>
      </header>

      <Separator className="bg-slate-200 dark:bg-white/10" />

      {/* KPI CARDS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {loading
          ? Array.from({ length: 4 }).map((_, i) => (
            <Card key={i} className="rounded-md border-none bg-white shadow-lg dark:bg-[#0b1120]">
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
              className="group rounded-md border-none bg-white shadow-lg transition-all hover:-translate-y-0.5 hover:shadow-xl dark:bg-[#0b1120]"
            >
              <CardContent className="p-5">
                <div className="flex justify-between items-start mb-3">
                  <span className="text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider leading-none">
                    {kpi.label}
                  </span>
                  <div
                    className={`p-2 rounded-xl ${kpi.bg} transition-transform group-hover:scale-110`}
                  >
                    <kpi.icon size={16} className={kpi.color} />
                  </div>
                </div>
                <p className="text-4xl font-black text-slate-800 dark:text-slate-200 tracking-tighter leading-none mb-2">
                  {kpi.value}
                </p>
                <div
                  className={`flex items-center gap-1 text-[10px] font-black uppercase ${kpi.bueno === null ? "text-slate-400" : kpi.bueno ? "text-emerald-500" : "text-rose-500"}`}
                >
                  {kpi.dir > 0 ? (
                    <ArrowUpRight size={12} />
                  ) : kpi.dir < 0 ? (
                    <ArrowDownRight size={12} />
                  ) : (
                    <Minus size={12} />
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
        <RegistrosRecientes registros={registrosRecientes} loading={loading} />

        {/* Top 5 Ranking */}
        <Card className="overflow-hidden rounded-md border-none bg-white shadow-xl dark:bg-[#0b1120]">
          <CardHeader className="bg-gradient-to-b from-[#004a99]/5 to-transparent px-6 pb-3 pt-6 dark:from-[#0061bd]/10">
            <CardTitle className="flex items-center gap-2 text-lg font-bold uppercase tracking-tight text-slate-800 dark:text-slate-100">
              <TrendingUp size={20} className="text-amber-500" />
              Top 5 del Mes
            </CardTitle>
            <p className="mt-1 text-xs font-semibold text-slate-500 dark:text-slate-400">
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
                  className={`flex items-center gap-3 rounded-2xl border p-3 transition-all hover:-translate-y-0.5 hover:shadow-md ${r.pos === 1 ? "border-amber-200 bg-gradient-to-r from-amber-50 to-yellow-50 dark:border-amber-500/30 dark:from-amber-500/20 dark:to-yellow-500/10" : "border-slate-100 bg-slate-50 dark:border-slate-700 dark:bg-slate-800"}`}
                >
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-base font-bold shadow-sm ${r.pos === 1 ? "bg-amber-400 text-white" : r.pos === 2 ? "bg-slate-300 text-slate-700 dark:bg-slate-600 dark:text-slate-100" : r.pos === 3 ? "bg-amber-700/60 text-white" : "bg-slate-100 text-slate-500 dark:bg-slate-700 dark:text-slate-300"}`}
                  >
                    {r.pos}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="truncate text-sm font-semibold uppercase text-slate-800 dark:text-slate-100">
                      {r.nombre}
                    </p>
                    <p className="text-xs font-bold text-slate-500 dark:text-slate-400">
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
            label: "Estadísticas",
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
            className={`flex items-center gap-3 p-5 ${color} rounded-md text-white dark:text-white shadow-sm hover:opacity-90 hover:-translate-y-0.5 transition-all group`}
          >
            <div className="p-2.5 bg-white/10 rounded-xl group-hover:bg-white/20 transition-colors">
              <Icon size={20} className="text-white/90" />
            </div>
            <span className="text-sm font-bold uppercase tracking-wide leading-tight text-white">
              {label}
            </span>
            <ArrowUpRight
              size={14}
              className="ml-auto text-white opacity-50 group-hover:opacity-100 transition-opacity"
            />
          </a>
        ))}
      </div>
    </div>
  );
}