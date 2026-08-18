// src/features/dashboard/components/AttendanceChart.tsx
"use client";
import { BarChart3 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid } from "recharts";
import type { SerieDataPoint } from "../services/adminDashboardService";

type Period = "diario" | "semanal" | "mensual";

const chartConfig = {
  temprano: { label: "Temprano", color: "#12b880ff" },
  tardanza: { label: "Tardanza", color: "#f59e0b" },
  falta: { label: "Falta", color: "#ef4444" },
} satisfies ChartConfig;

interface AttendanceChartProps {
  isLoading: boolean;
  currentTime: Date;
  period: Period;
  setPeriod: (p: Period) => void;
  serie: SerieDataPoint[];
}

export function AttendanceChart({
  isLoading,
  currentTime,
  period,
  setPeriod,
  serie,
}: AttendanceChartProps) {
  const periodLabels: Record<Period, string> = {
    diario: "Hoy",
    semanal: "Últimos 7 días",
    mensual: currentTime.toLocaleDateString("es-PE", {
      month: "long",
      year: "numeric",
    }),
  };

  return (
    <Card className="border-none shadow-xl rounded-md overflow-hidden">
      <CardHeader className="pb-2 pt-5 px-6">
        <div className="flex flex-wrap justify-between items-center gap-3">
          <div>
            <CardTitle className="text-lg font-bold text-slate-800 uppercase tracking-tight flex items-center gap-2">
              <BarChart3 size={20} className="text-[#0061bd]" />
              Estadísticas de Asistencia
            </CardTitle>
            <p className="text-[10px] text-slate-400 font-bold mt-0.5">
              {periodLabels[period]}
            </p>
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
                {p === "diario"
                  ? "Diario"
                  : p === "semanal"
                    ? "Semanal"
                    : "Mensual"}
              </button>
            ))}
          </div>
        </div>
      </CardHeader>
      <CardContent className="px-2 pb-4">
        {isLoading ? (
          <Skeleton className="h-48 w-full rounded-md" />
        ) : (
          <ChartContainer
            config={chartConfig}
            className="h-52 min-h-52 w-full min-w-0"
          >
            <AreaChart
              data={serie}
              margin={{ top: 6, right: 16, left: -20, bottom: 0 }}
            >
              <defs>
                <linearGradient id="fillTemprano" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0061bd" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#0061bd" stopOpacity={0.02} />
                </linearGradient>
                <linearGradient id="fillTardanza" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.02} />
                </linearGradient>
                <linearGradient id="fillFalta" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ef4444" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#ef4444" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} stroke="#f1f5f9" />
              <XAxis
                dataKey="periodo"
                tickLine={false}
                axisLine={false}
                tick={{
                  fontSize: 9,
                  fontWeight: 700,
                  fill: "#94a3b8",
                  fontFamily: "Inter",
                }}
                tickMargin={8}
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                tick={{
                  fontSize: 9,
                  fontWeight: 700,
                  fill: "#94a3b8",
                  fontFamily: "Inter",
                }}
              />
              <ChartTooltip
                cursor={{ stroke: "#e2e8f0", strokeWidth: 1 }}
                content={<ChartTooltipContent indicator="dot" />}
              />
              <ChartLegend content={<ChartLegendContent />} />
              <Area
                dataKey="temprano"
                type="natural"
                fill="url(#fillTemprano)"
                stroke="#0061bd"
                strokeWidth={2}
                dot={false}
              />
              <Area
                dataKey="tardanza"
                type="natural"
                fill="url(#fillTardanza)"
                stroke="#f59e0b"
                strokeWidth={2}
                dot={false}
              />
              <Area
                dataKey="falta"
                type="natural"
                fill="url(#fillFalta)"
                stroke="#ef4444"
                strokeWidth={2}
                dot={false}
              />
            </AreaChart>
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  );
}
