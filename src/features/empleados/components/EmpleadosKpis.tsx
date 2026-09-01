import { Users, UserCheck, ShieldCheck, Search } from "lucide-react";
import { Card } from "@/components/ui/card";
import type { Empleado } from "@/types/empleado.types";

interface EmpleadosKpisProps {
  employees: Empleado[];
  filteredEmployees: Empleado[];
  pendingRequests?: number;
}

export function EmpleadosKpis({
  employees,
  filteredEmployees,
  pendingRequests = 0,
}: EmpleadosKpisProps) {
  // ✅ Defensivo: nunca undefined
  const list = employees ?? [];
  const shown = filteredEmployees ?? [];

  const activos = list.filter((e) => e.status === "Activo").length;
  const supervisores = list.filter((e) =>
    (e.type ?? "").toLowerCase().includes("supervisor"),
  ).length;
  const total = list.length;
  const pct = total > 0 ? Math.round((activos / total) * 100) : 0;

  const items = [
    {
      t: "TOTAL EMPLEADOS",
      v: total,
      i: <Users size={16} />,
      tc: "text-slate-500 dark:text-slate-400",
      trend: `${total} registrados`,
      trendUp: true,
    },
    {
      t: "ACTIVOS",
      v: activos,
      i: <UserCheck size={16} />,
      tc: "text-emerald-500",
      trend: `${pct}% del total`,
      trendUp: true,
    },
    {
      t: "SUPERVISORES",
      v: supervisores,
      i: <ShieldCheck size={16} />,
      tc: "text-sky-500",
      trend: "creados por admin",
      trendUp: true,
    },
    {
      t: "PENDIENTES",
      v: pendingRequests,
      i: <Search size={16} />,
      tc: "text-primary dark:text-sky-400",
      trend: `${shown.length} visibles en tabla`,
      trendUp: pendingRequests === 0,
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {items.map((s, idx) => (
        <Card
          key={idx}
          className="border border-slate-200 dark:border-[#1e2c42] shadow-md rounded-xl bg-white dark:bg-[#101826] px-5 py-5 flex flex-col justify-between transition-all hover:-translate-y-0.5 hover:shadow-lg"
        >
          <div className="flex justify-between items-center">
            <span className="text-[9px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest leading-none">
              {s.t}
            </span>
            <div className={`${s.tc} opacity-60`}>{s.i}</div>
          </div>
          <span className="text-4xl font-black text-slate-900 dark:text-white tracking-tighter leading-none mt-2">
            {s.v}
          </span>
          <span
            className={`text-[9px] font-black uppercase mt-2 flex items-center gap-1 ${s.trendUp
                ? "text-green-600 dark:text-green-400"
                : "text-amber-600 dark:text-amber-400"
              }`}
          >
            <span className="text-[10px]">{s.trendUp ? "↗" : "↘"}</span> {s.trend}
          </span>
        </Card>
      ))}
    </div>
  );
}