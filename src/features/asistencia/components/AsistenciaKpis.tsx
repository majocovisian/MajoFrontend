// src/features/asistencia/components/AsistenciaKpis.tsx
import * as React from "react";
import {
  Users,
  GraduationCap,
  CheckCircle2,
  Clock,
  UserCheck,
  UserMinus,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import type {
  AsistenciaKpis as AsistenciaKpisType,
  TipoUsuario,
} from "../hooks/useAsistenciaReporte";

interface Props {
  kpis: AsistenciaKpisType | null;
  tipoUsuario?: TipoUsuario;
}

export function AsistenciaKpis({ kpis, tipoUsuario = "empleado" }: Props) {
  if (!kpis) return null;

  const stats = [
    {
      t: tipoUsuario === "practicante" ? "PRACTICANTES" : "EMPLEADOS",
      v: kpis.totalEmpleados,
      i:
        tipoUsuario === "practicante" ? (
          <GraduationCap size={16} />
        ) : (
          <Users size={16} />
        ),
      tc: "text-muted-foreground",
    },
    {
      t: "ASISTIERON",
      v: kpis.asistieron,
      i: <UserCheck size={16} />,
      tc: "text-green-500",
    },
    {
      t: "PUNTUALES",
      v: kpis.puntuales,
      i: <CheckCircle2 size={16} />,
      tc: "text-primary",
    },
    {
      t: "TARDANZAS",
      v: kpis.tardanzas,
      i: <Clock size={16} />,
      tc: "text-amber-500",
    },
    {
      t: "AUSENTES",
      v: kpis.ausentes,
      i: <UserMinus size={16} />,
      tc: "text-destructive",
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
      {stats.map((s, idx) => (
        <Card
          key={idx}
          className="flex h-24 flex-col justify-center rounded-md border border-slate-200 bg-white px-5 py-4 shadow-md transition-all hover:-translate-y-0.5 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="flex justify-between items-center mb-1">
            <span className="text-[9px] font-black text-muted-foreground uppercase tracking-widest leading-none">
              {s.t}
            </span>
            <div className={`${s.tc} opacity-50`}>{s.i}</div>
          </div>
          <div className="flex items-baseline gap-2 leading-none">
            <span className="text-4xl font-black text-foreground tracking-tighter">
              {s.v}
            </span>
          </div>
        </Card>
      ))}
    </div>
  );
}
