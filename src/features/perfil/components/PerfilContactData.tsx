// src/features/perfil/components/PerfilContactData.tsx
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
          label="WhatsApp"
          value={profile.whatsapp}
          icon={MessageCircle}
        />
        <DetailItem
          label="Email Personal"
          value={profile.correo_personal}
          icon={Mail}
        />
        <DetailItem label="Dirección" value={profile.direccion} icon={MapPin} />
      </div>

      {hasEmergency && (
        <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50/50 p-4 space-y-4">
          <div className="flex items-center gap-2">
            <AlertTriangle size={14} className="text-amber-600" />
            <h4 className="text-[10px] font-black text-amber-700 uppercase tracking-widest">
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
