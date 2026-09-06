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
        <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
          <Icon size={15} />
        </div>
      )}
      <div className="flex flex-col space-y-0.5 min-w-0 flex-1">
        <label className="text-[9px] font-black text-muted-foreground uppercase tracking-wider">
          {label}
        </label>
        <div className="text-sm font-bold text-foreground tracking-tight pb-2 border-b border-border break-all">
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

export const PerfilPersonalData = React.memo(function PerfilPersonalData({ profile }: Props) {
  const documentoCompleto = [profile.tipo_documento, profile.numero_documento]
    .filter(Boolean)
    .join(" ");
  const fechaNac = profile.fecha_nacimiento
    ? `${formatDate(profile.fecha_nacimiento)} ${calcEdad(profile.fecha_nacimiento)}`
    : null;

  return (
    <div className="space-y-8">
      <div className="space-y-6">
        <div
          className="flex items-center gap-2 pb-2 border-b-2"
          style={{ borderColor: "rgba(37,99,235,0.3)" }}
        >
          <div
            className="flex h-8 w-8 items-center justify-center rounded-md text-white"
            style={{ backgroundColor: "#2563eb" }}
          >
            <UserCircle2 size={18} />
          </div>
          <h3 className="text-sm font-black text-foreground uppercase tracking-widest">
            Datos Personales
          </h3>
        </div>
        <div className="space-y-4 pl-1">
          <DetailItem
            label="Nombres"
            value={profile.nombres}
            icon={UserCircle2}
          />
          <DetailItem
            label="Apellidos"
            value={profile.apellidos}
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
        </div>
      </div>

      <div className="space-y-6">
        <div
          className="flex items-center gap-2 pb-2 border-b-2"
          style={{ borderColor: "rgba(5,150,105,0.3)" }}
        >
          <div
            className="flex h-8 w-8 items-center justify-center rounded-md text-white"
            style={{ backgroundColor: "#059669" }}
          >
            <MapPin size={18} />
          </div>
          <h3 className="text-sm font-black text-foreground uppercase tracking-widest">
            Ubicación
          </h3>
        </div>
        <div className="space-y-4 pl-1">
          <DetailItem
            label="Dirección"
            value={profile.direccion}
            icon={MapPin}
          />
          <DetailItem label="Distrito" value={profile.distrito} icon={MapPin} />
        </div>
      </div>
    </div>
  );
});
