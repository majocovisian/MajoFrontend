import * as React from "react";
import { Users, ShoppingCart, TrendingUp } from "lucide-react";
import { MetricasRanking } from "@/types/ranking.types";

interface Props {
  metrics: MetricasRanking;
  tipo?: "ventas" | "asistencia";
}

export function RankingKpis({ metrics, tipo = "asistencia" }: Props) {
  const isVentas = tipo === "ventas";
  const progress = Math.min(100, Math.round((metrics.ventasTotales / Math.max(metrics.metaMensual, 1)) * 100));
  const stats = isVentas
    ? [
        { label: "Promedio Asistencia", value: metrics.promedioAsistencia, icon: Users, color: "from-blue-600 to-blue-800" },
        { label: "Ventas Realizadas", value: `${metrics.ventasTotales} ventas`, icon: ShoppingCart, color: "from-emerald-600 to-emerald-800" },
        { label: "Meta Mensual", value: `${metrics.metaMensual} ventas`, icon: TrendingUp, color: "from-purple-600 to-purple-800", bar: true },
      ]
    : [
        { label: "Promedio Asistencia", value: metrics.promedioAsistencia, icon: Users, color: "from-blue-600 to-blue-800" },
        { label: "Asistencia del Mes", value: metrics.promedioAsistencia, icon: TrendingUp, color: "from-emerald-600 to-emerald-800" },
        { label: "Meta Mensual", value: "100%", icon: TrendingUp, color: "from-purple-600 to-purple-800", bar: true },
      ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
      {stats.map((s, i) => (
        <div key={i} className="relative group bg-white rounded-2xl p-4 shadow-xl border border-slate-100 text-slate-900 overflow-hidden transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl">
          <div className="absolute inset-0 bg-gradient-to-br from-slate-50/0 via-slate-50/50 to-slate-50/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          
          <div className="flex items-center gap-2 mb-2 relative z-10">
            <s.icon size={16} className="text-[#004a99]/80" />
            <p className="text-[11px] font-black text-slate-500 uppercase tracking-tight text-left">{s.label}</p>
          </div>
          <h4 className="text-2xl font-black leading-none tabular-nums text-black relative z-10 text-left">{s.value}</h4>
          {s.bar && (
            <div className="mt-2 h-1.5 bg-slate-100 rounded-full overflow-hidden relative z-10">
              <div className="h-full bg-gradient-to-r from-[#004a99] to-[#0061bd] rounded-full shadow-sm" style={{ width: `${progress}%` }} />
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
