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
    if (isNaN(inicio.getTime())) return "—";
    if (ahora < inicio) return "0 días";

    let years = ahora.getFullYear() - inicio.getFullYear();
    let months = ahora.getMonth() - inicio.getMonth();
    let days = ahora.getDate() - inicio.getDate();

    if (days < 0) {
      months -= 1;
      const prevMonth = new Date(ahora.getFullYear(), ahora.getMonth(), 0);
      days += prevMonth.getDate();
    }
    if (months < 0) {
      years -= 1;
      months += 12;
    }

    const parts: string[] = [];
    if (years > 0) parts.push(`${years} año${years !== 1 ? "s" : ""}`);
    if (months > 0) parts.push(`${months} mes${months !== 1 ? "es" : ""}`);
    if (days > 0 || parts.length === 0)
      parts.push(`${days} día${days !== 1 ? "s" : ""}`);

    return parts.join(" ");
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
    <div className="flex items-start gap-4 p-5 rounded-xl border border-border bg-background hover:shadow-lg transition-all duration-300">
      <div
        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg"
        style={{ backgroundColor: color }}
      >
        <Icon size={22} className="text-white" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest leading-none">
          {label}
        </p>
        <p className="mt-1.5 text-base sm:text-lg md:text-xl font-black text-foreground leading-tight break-words">
          {value}
        </p>
        <p className="mt-1.5 text-xs font-medium text-muted-foreground break-words">
          {sub}
        </p>
      </div>
    </div>
  );
}

export function PerfilQuickStats({ profile }: Props) {
  return (
    <div className="p-6 border-b border-border bg-muted/30">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard
          icon={CalendarDays}
          label="Antigüedad"
          value={calcAntiguedad(profile.fecha_ingreso)}
          sub={`Desde ${profile.fecha_ingreso || "—"}`}
          color="#2563eb"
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
          color="#f97316"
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
          color="#10b981"
        />
      </div>
    </div>
  );
}
