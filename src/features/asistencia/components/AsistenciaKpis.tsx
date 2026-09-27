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
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
      {stats.map((s, idx) => (
        <Card
          key={idx}
          className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="flex items-center justify-between gap-3">
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
              {s.t}
            </p>
            <div className={s.tc}>{s.i}</div>
          </div>
          <p className="mt-3 text-3xl font-black leading-none text-slate-950 dark:text-white">
            {s.v}
          </p>
        </Card>
      ))}
    </div>
  );
}
