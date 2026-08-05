// src/features/perfil/components/PerfilPersonalData.tsx
import * as React from "react";
import { UserCircle2, FileText, Globe, Calendar, MapPin } from "lucide-react";
import { UserProfile } from "../types/perfil.types";

interface Props {
  profile: UserProfile;
}

function DetailItem({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string | null;
  icon?: React.ElementType;
}) {
  return (
    <div className="flex items-start gap-3">
      {Icon && (
        <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-400">
          <Icon size={15} />
        </div>
      )}
      <div className="flex flex-col space-y-0.5 min-w-0 flex-1">
        <label className="text-[9px] font-black text-slate-400 uppercase tracking-wider">
          {label}
        </label>
        <div className="text-sm font-bold text-slate-700 tracking-tight pb-2 border-b border-slate-100 break-all">
          {value || "—"}
        </div>
      </div>
    </div>
  );
}

function formatDate(dateStr: string | null): string {
  if (!dateStr) return "—";
  try {
    const date = new Date(dateStr + "T00:00:00");
    return date.toLocaleDateString("es-PE", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  } catch {
    return dateStr;
  }
}

function calcEdad(dateStr: string | null): string {
  if (!dateStr) return "";
  try {
    const birth = new Date(dateStr + "T00:00:00");
    const now = new Date();
    let age = now.getFullYear() - birth.getFullYear();
    const m = now.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && now.getDate() < birth.getDate())) age--;
    return `(${age} años)`;
  } catch {
    return "";
  }
}

export function PerfilPersonalData({ profile }: Props) {
  const documentoCompleto = [profile.tipo_documento, profile.numero_documento]
    .filter(Boolean)
    .join(" ");

  const fechaNac = profile.fecha_nacimiento
    ? `${formatDate(profile.fecha_nacimiento)} ${calcEdad(profile.fecha_nacimiento)}`
    : null;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 pb-2 border-b-2 border-[#004a99]/10">
        <div className="flex h-7 w-7 items-center justify-center rounded-md bg-[#004a99] text-white">
          <UserCircle2 size={14} />
        </div>
        <h3 className="text-xs font-black text-[#004a99] uppercase tracking-widest">
          Datos Personales
        </h3>
      </div>
      <div className="space-y-4 pl-1">
        <DetailItem
          label="Nombres Completos"
          value={`${profile.nombres} ${profile.apellidos}`.trim()}
          icon={UserCircle2}
        />
        <DetailItem
          label="Documento de Identidad"
          value={documentoCompleto || null}
          icon={FileText}
        />
        <DetailItem
          label="Nacionalidad"
          value={profile.nacionalidad}
          icon={Globe}
        />
        <DetailItem
          label="Fecha de Nacimiento"
          value={fechaNac}
          icon={Calendar}
        />
        <DetailItem label="Dirección" value={profile.direccion} icon={MapPin} />
        <DetailItem label="Distrito" value={profile.distrito} icon={MapPin} />
      </div>
    </div>
  );
}
