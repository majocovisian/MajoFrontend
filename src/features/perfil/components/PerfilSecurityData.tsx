// src/features/perfil/components/PerfilSecurityData.tsx
import * as React from "react";
import {
  Shield,
  Landmark,
  CreditCard,
  Hash,
  Mail,
  User,
  Clock,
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

function formatDateTime(dateStr: string | null): string {
  if (!dateStr) return "Nunca registrado";
  try {
    const date = new Date(dateStr);
    return date.toLocaleString("es-PE", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return dateStr;
  }
}

export function PerfilSecurityData({ profile }: Props) {
  return (
    <div className="space-y-8">
      {/* Cuenta */}
      <div className="space-y-6">
        <div className="flex items-center gap-2 pb-2 border-b-2 border-slate-200">
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-slate-700 text-white">
            <Shield size={14} />
          </div>
          <h3 className="text-xs font-black text-[#004a99] uppercase tracking-widest">
            Cuenta
          </h3>
        </div>
        <div className="space-y-4 pl-1">
          <DetailItem
            label="Usuario de Sistema"
            value={profile.usuario}
            icon={User}
          />
          <DetailItem
            label="Email Corporativo"
            value={profile.correo_empresarial}
            icon={Mail}
          />
          <DetailItem
            label="Último Acceso"
            value={formatDateTime(profile.ultimo_login)}
            icon={Clock}
          />
        </div>
      </div>

      {/* Banco */}
      <div className="space-y-6">
        <div className="flex items-center gap-2 pb-2 border-b-2 border-emerald-200">
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-emerald-600 text-white">
            <Landmark size={14} />
          </div>
          <h3 className="text-xs font-black text-[#004a99] uppercase tracking-widest">
            Datos Bancarios
          </h3>
        </div>
        <div className="space-y-4 pl-1">
          <DetailItem label="Banco" value={profile.banco} icon={Landmark} />
          <DetailItem
            label="Número de Cuenta"
            value={profile.numero_cuenta}
            icon={CreditCard}
          />
          <DetailItem label="CCI" value={profile.cci} icon={Hash} />
          <DetailItem label="Moneda" value={profile.tipo_moneda} icon={Hash} />
        </div>
      </div>
    </div>
  );
}
