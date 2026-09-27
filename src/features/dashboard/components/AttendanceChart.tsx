// src/features/dashboard/components/AttendanceChart.tsx
"use client";
import * as React from "react";
import { BarChart3, PieChart as PieIcon } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig,
} from "@/components/ui/chart";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, PieChart, Pie, Cell,
} from "recharts";
import type { SerieDataPoint, DesgloseHoy } from "../services/adminDashboardService";

type Period = "diario" | "semanal" | "mensual";

const chartConfig = {
  temprano: { label: "Temprano", color: "#22c55e" },
  tardanza: { label: "Tardanza", color: "#f97316" },
  falta: { label: "Falta", color: "#ef4444" },
  descanso: { label: "Descanso", color: "#cbd5e1" },
} satisfies ChartConfig;

interface AttendanceChartProps {
  isLoading: boolean;
  currentTime: Date;
  period: Period;
  setPeriod: (p: Period) => void;
  serie: SerieDataPoint[];
  desgloseHoy: DesgloseHoy;
}

export const AttendanceChart = React.memo(function AttendanceChart({
  isLoading, currentTime, period, setPeriod, serie, desgloseHoy,
}: AttendanceChartProps) {
  const periodoReal: Exclude<Period, "diario"> =
    period === "diario" ? "semanal" : period;

  const periodLabels = React.useMemo<Record<string, string>>(
    () => ({
      semanal: "Últimos 7 días",
      mensual: currentTime.toLocaleDateString("es-PE", { month: "long", year: "numeric" }),
    }),
    [currentTime],
  );

  // ✅✅ 4 porciones: suman el TOTAL de empleados activos
  const pieData = React.useMemo(
    () => [
      { name: "Temprano", value: desgloseHoy?.temprano ?? 0, color: "#22c55e" },
      { name: "Tardanza", value: desgloseHoy?.tardanza ?? 0, color: "#f97316" },
      { name: "Falta", value: desgloseHoy?.falta ?? 0, color: "#ef4444" },
      { name: "Descanso", value: desgloseHoy?.descanso ?? 0, color: "#cbd5e1" },
    ],
    [desgloseHoy],
  );
  const totalEmpleados = pieData.reduce((a, b) => a + b.value, 0);
  const marcaron = (desgloseHoy?.temprano ?? 0) + (desgloseHoy?.tardanza ?? 0);
  const pieVisible = pieData.filter((d) => d.value > 0);

  return (
    <Card className="border-none shadow-xl rounded-md overflow-hidden">
      <CardHeader className="pb-2 pt-5 px-6">
        <div className="flex flex-wrap justify-between items-center gap-3">
          <div>
            <CardTitle className="text-lg font-bold text-slate-800 dark:text-slate-200 uppercase tracking-tight flex items-center gap-2">
              <BarChart3 size={20} className="text-[#0061bd] dark:text-blue-300" />
              Estadísticas de Asistencia
            </CardTitle>
            <p className="text-[10px] text-slate-400 font-bold mt-0.5">
              {periodLabels[periodoReal]}
            </p>
          </div>
          <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 rounded-md p-1">
            {(["semanal", "mensual"] as Period[]).map((p) => (
              <button
                key={p}
                onClick={() => setPeriod(p)}
                className={`px-3 py-1 rounded text-[10px] font-black uppercase tracking-wide transition-all ${periodoReal === p
                  ? "bg-white dark:bg-slate-700 text-[#004a99] dark:text-blue-100 shadow-sm"
                  : "text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                  }`}
              >
                {p === "semanal" ? "Semanal" : "Mensual"}
              </button>
            ))}
          </div>
        </div>
      </CardHeader>

      <CardContent className="px-2 pb-4">
        {isLoading ? (
          <Skeleton className="h-48 w-full rounded-md" />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* ✅ ÁREA: semana / mes */}
            <div className="lg:col-span-2 lg:border-r lg:border-slate-200/80 lg:pr-4 dark:lg:border-slate-700">
              <ChartContainer config={chartConfig} className="h-56 min-h-56 w-full min-w-0">
                <AreaChart data={serie} margin={{ top: 6, right: 16, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="fillTemprano" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#22c55e" stopOpacity={0.02} />
                    </linearGradient>
                    <linearGradient id="fillTardanza" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f97316" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#f97316" stopOpacity={0.02} />
                    </linearGradient>
                    <linearGradient id="fillFalta" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#ef4444" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid vertical={false} stroke="var(--border)" />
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
                    cursor={{ stroke: "#64748b", strokeWidth: 1 }}
                    content={<ChartTooltipContent indicator="dot" />}
                  />
                  <Area dataKey="temprano" type="natural" fill="url(#fillTemprano)" stroke="#22c55e" strokeWidth={2} dot={false} />
                  <Area dataKey="tardanza" type="natural" fill="url(#fillTardanza)" stroke="#f97316" strokeWidth={2} dot={false} />
                  <Area dataKey="falta" type="natural" fill="url(#fillFalta)" stroke="#ef4444" strokeWidth={2} dot={false} />
                </AreaChart>
              </ChartContainer>
            </div>

            {/* ✅✅ DONUT: los 4 estados + total al centro + leyenda con conteos */}
            <div className="lg:col-span-1 flex flex-col">
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 px-4 flex items-center gap-1">
                <PieIcon size={12} /> Hoy · {marcaron} de {totalEmpleados} marcaron
              </p>

              <div className="relative h-52 min-h-52 w-full">
                <ChartContainer config={chartConfig} className="h-52 w-full">
                  <PieChart>
                    <ChartTooltip content={<ChartTooltipContent hideLabel />} />
                    <Pie
                      data={pieVisible}
                      dataKey="value"
                      nameKey="name"
                      innerRadius="68%"
                      outerRadius="90%"
                      paddingAngle={2}
                      strokeWidth={2}
                    >
                      {pieVisible.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ChartContainer>
                {/* Total al centro del donut */}
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-3xl font-black text-slate-800 dark:text-slate-200 tabular-nums">
                    {totalEmpleados}
                  </span>
                  <span className="text-[9px] font-bold uppercase tracking-widest text-slate-400">
                    empleados
                  </span>
                </div>
              </div>

              {/* Leyenda con conteos (siempre muestra las 4 categorías) */}
              <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 px-4 pb-2">
                {pieData.map((d) => (
                  <div key={d.name} className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5 text-[10px] font-bold text-slate-500 dark:text-slate-400">
                      <span className="h-2 w-2 rounded-full shrink-0" style={{ background: d.color }} />
                      {d.name}
                    </span>
                    <span className="text-[10px] font-black text-slate-700 dark:text-slate-300 tabular-nums">
                      {d.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
});