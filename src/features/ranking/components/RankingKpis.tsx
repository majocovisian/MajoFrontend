import * as React from "react";
import { Users, ShoppingCart, TrendingUp } from "lucide-react";
import { MetricasRanking } from "@/types/ranking.types";

interface Props {
  metrics: MetricasRanking;
  tipo?: "ventas" | "asistencia";
  metaVentas?: number; // ✅✅ Meta personalizable = VENTAS objetivo del mes (default 100)
}

export const RankingKpis = React.memo(function RankingKpis({
  metrics,
  tipo = "asistencia",
  metaVentas,
}: Props) {
  const isVentas = tipo === "ventas";
  const meta = Math.max(metaVentas ?? 100, 1);

  // ✅ Ventas: progreso = ventas realizadas / meta de ventas
  // ✅ Asistencia: progreso = promedio de asistencia (meta fija 100%)
  const progress = isVentas
    ? Math.min(100, Math.round((metrics.ventasTotales / meta) * 100))
    : Math.min(
      100,
      Math.round(Number(String(metrics.promedioAsistencia).replace("%", "")) || 0),
    );

  const stats = isVentas
    ? [
      { label: "Promedio Asistencia", value: metrics.promedioAsistencia, icon: Users, color: "from-blue-600 to-blue-800" },
      { label: "Ventas Realizadas", value: `${metrics.ventasTotales} ventas`, icon: ShoppingCart, color: "from-emerald-600 to-emerald-800" },
      // ✅✅ La meta de VENTAS viene del admin (personalizable)
      { label: "Meta Mensual", value: `${meta} ventas`, icon: TrendingUp, color: "from-purple-600 to-purple-800", bar: true },
    ]
    : [
      { label: "Promedio Asistencia", value: metrics.promedioAsistencia, icon: Users, color: "from-blue-600 to-blue-800" },
      { label: "Asistencia del Mes", value: metrics.promedioAsistencia, icon: TrendingUp, color: "from-emerald-600 to-emerald-800" },
      // ✅✅ Asistencia: meta FIJA 100% (no la toca el admin)
      { label: "Meta Mensual", value: "100%", icon: TrendingUp, color: "from-purple-600 to-purple-800", bar: true },
    ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
      {stats.map((s, i) => (
        <div
          key={i}
          className="relative group bg-white rounded-2xl p-4 shadow-xl border border-slate-100 text-slate-900 overflow-hidden transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl dark:bg-[#0f172a] dark:border-slate-700 dark:text-white"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-slate-50/0 via-slate-50/50 to-slate-50/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 dark:from-white/0 dark:via-white/5 dark:to-white/0" />

          <div className="flex items-center gap-2 mb-2 relative z-10">
            <s.icon size={16} className="text-[#004a99]/80 dark:text-blue-400/80" />
            <p className="text-[11px] font-black text-slate-500 uppercase tracking-tight text-left dark:text-slate-400">
              {s.label}
            </p>
          </div>

          <h4 className="text-2xl font-black leading-none tabular-nums text-black relative z-10 text-left dark:text-white">
            {s.value}
          </h4>

          {s.bar && (
            <div className="mt-3 relative z-10">
              <div className="flex items-center justify-between mb-1">
                <span className="text-[9px] font-bold text-slate-400 uppercase">Progreso</span>
                <span className="text-[9px] font-black text-[#004a99] dark:text-blue-400">{progress}%</span>
              </div>
              <div className="h-2 bg-slate-100 rounded-full overflow-hidden dark:bg-slate-800">
                <div
                  className="h-full bg-gradient-to-r from-[#004a99] to-[#0061bd] rounded-full shadow-sm transition-all duration-500 dark:from-blue-600 dark:to-blue-400"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
});