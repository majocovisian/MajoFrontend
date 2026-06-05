import { Card } from "@/components/ui/card";
import { Users, UserCheck, UserX, Search } from "lucide-react";
import type { Empleado } from "@/types/empleado.types";

interface EmpleadosKpisProps {
  employees: Empleado[];
  filteredEmployees: Empleado[];
  pendingRequests?: number;
}

export function EmpleadosKpis({ employees, filteredEmployees, pendingRequests = 0 }: EmpleadosKpisProps) {
  const activos = employees.filter(e => e.status === "Activo").length;
  const supervisores = employees.filter(e => e.type.toLowerCase().includes("supervisor")).length;
  const total = employees.length;
  const mostrados = filteredEmployees.length;

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {[
        { 
          t: "TOTAL EMPLEADOS", 
          v: total, 
          i: <Users size={16} />, 
          tc: "text-muted-foreground", 
          trend: `${total} registrados`, 
          trendUp: true 
        },
        { 
          t: "ACTIVOS", 
          v: activos, 
          i: <UserCheck size={16} />, 
          tc: "text-green-500", 
          trend: `${Math.round((activos / Math.max(total, 1)) * 100)}% del total`, 
          trendUp: true 
        },
        { 
          t: "SUPERVISORES", 
          v: supervisores, 
          i: <UserX size={16} />, 
          tc: "text-[#004a99]", 
          trend: "creados por admin", 
          trendUp: true 
        },
        { 
          t: "PENDIENTES", 
          v: pendingRequests, 
          i: <Search size={16} />, 
          tc: "text-primary", 
          trend: `${mostrados} visibles en tabla`, 
          trendUp: pendingRequests === 0 
        },
      ].map((s, idx) => (
        <Card key={idx} className="border-none shadow-md rounded-xl bg-white px-5 py-5 flex flex-col justify-between transition-all hover:-translate-y-0.5 hover:shadow-lg">
          <div className="flex justify-between items-center">
            <span className="text-[9px] font-black text-muted-foreground uppercase tracking-widest leading-none">{s.t}</span>
            <div className={`${s.tc} opacity-50`}>{s.i}</div>
          </div>
          <span className="text-4xl font-black text-foreground tracking-tighter leading-none mt-2">{s.v}</span>
          <span className={`text-[9px] font-black uppercase mt-2 flex items-center gap-1 ${s.trendUp ? 'text-green-500' : 'text-amber-500'}`}>
            <span className="text-[10px]">{s.trendUp ? '↗' : '↘'}</span> {s.trend}
          </span>
        </Card>
      ))}
    </div>
  );
}
