import * as React from "react";
import {
  Phone,
  MessageCircle,
  Mail,
  MapPin,
  AlertTriangle,
} from "lucide-react";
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

export function PerfilContactData({ profile }: Props) {
  const hasEmergency =
    profile.telefono_emergencia || profile.contacto_emergencia;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 pb-2 border-b-2 border-[#00a3e0]/10">
        <div className="flex h-7 w-7 items-center justify-center rounded-md bg-[#00a3e0] text-white">
          <Phone size={14} />
        </div>
        <h3 className="text-xs font-black text-[#004a99] uppercase tracking-widest">
          Contacto
        </h3>
      </div>
      <div className="space-y-4 pl-1">
        <DetailItem label="Teléfono" value={profile.telefono} icon={Phone} />
        <DetailItem
          label="Email Personal"
          value={profile.correo_personal}
          icon={Mail}
        />
      </div>
      {hasEmergency && (
        <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50/50 p-4 space-y-4 dark:bg-amber-950/30 dark:border-amber-800">
          <div className="flex items-center gap-2">
            <AlertTriangle
              size={14}
              className="text-amber-600 dark:text-amber-400"
            />
            <h4 className="text-[10px] font-black text-amber-700 dark:text-amber-300 uppercase tracking-widest">
              Contacto de Emergencia
            </h4>
          </div>
          <div className="space-y-3">
            <DetailItem
              label="Nombre del Contacto"
              value={profile.contacto_emergencia}
            />
            <DetailItem
              label="Teléfono de Emergencia"
              value={profile.telefono_emergencia}
              icon={Phone}
            />
          </div>
        </div>
      )}
    </div>
  );
}
