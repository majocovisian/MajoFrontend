// src/features/perfil/components/PerfilQuickStats.tsx
import * as React from "react";
import { Clock, Briefcase, CalendarDays } from "lucide-react";
import { UserProfile } from "../types/perfil.types";

interface Props {
  profile: UserProfile;
}

function calcAntiguedad(fechaIngreso: string): string {
  if (!fechaIngreso) return "—";
  try {
    const inicio = new Date(fechaIngreso + "T00:00:00");
    const ahora = new Date();
    const meses =
      (ahora.getFullYear() - inicio.getFullYear()) * 12 +
      (ahora.getMonth() - inicio.getMonth());
    const años = Math.floor(meses / 12);
    const mesesRestantes = meses % 12;
    if (años === 0)
      return `${mesesRestantes} mes${mesesRestantes !== 1 ? "es" : ""}`;
    if (mesesRestantes === 0) return `${años} año${años !== 1 ? "s" : ""}`;
    return `${años}a ${mesesRestantes}m`;
  } catch {
    return "—";
  }
}

function StatCard({
  icon: Icon,
  label,
  value,
  sub,
  color,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  sub: string;
  color: string;
}) {
  return (
    <div className="flex items-center gap-4 p-4 rounded-xl border border-slate-100 bg-white hover:shadow-sm transition-shadow">
      <div
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${color}`}
      >
        <Icon size={18} className="text-white" />
      </div>
      <div className="min-w-0">
        <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest leading-none">
          {label}
        </p>
        <p className="mt-1 text-lg font-black text-slate-800 leading-none truncate">
          {value}
        </p>
        <p className="mt-1 text-[9px] font-medium text-slate-400 truncate">
          {sub}
        </p>
      </div>
    </div>
  );
}

export function PerfilQuickStats({ profile }: Props) {
  return (
    <div className="p-6 border-b border-slate-200 bg-slate-50/50">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard
          icon={CalendarDays}
          label="Antigüedad"
          value={calcAntiguedad(profile.fecha_ingreso)}
          sub={`Desde ${profile.fecha_ingreso || "—"}`}
          color="bg-[#004a99]"
        />
        <StatCard
          icon={Briefcase}
          label="Tipo Empleado"
          value={
            profile.tipo_empleado
              ? profile.tipo_empleado.replace(/_/g, " ")
              : profile.rol || "—"
          }
          sub={
            profile.campana
              ? `Campaña: ${profile.campana}`
              : "Sin campaña asignada"
          }
          color="bg-[#00a3e0]"
        />
        <StatCard
          icon={Clock}
          label="Horario"
          value={profile.horario || "—"}
          sub={
            profile.estado?.toLowerCase() === "activo"
              ? "● Actualmente activo"
              : "○ Actualmente inactivo"
          }
          color="bg-emerald-500"
        />
      </div>
    </div>
  );
}
