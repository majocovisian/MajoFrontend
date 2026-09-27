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
      tc: "text-[#004a99] dark:text-[#5C9DFF]",
      trend: `${shown.length} visibles en tabla`,
      trendUp: pendingRequests === 0,
    },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-4">
      {items.map((s, idx) => (
        <Card
          key={idx}
          className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="flex items-center justify-between gap-3">
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
              {s.t}
            </span>
            <div className={s.tc}>{s.i}</div>
          </div>
          <span className="mt-3 text-3xl font-black leading-none text-slate-950 dark:text-white">
            {s.v}
          </span>
          <span
            className={`mt-2 flex items-center gap-1 text-[10px] font-black uppercase ${s.trendUp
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