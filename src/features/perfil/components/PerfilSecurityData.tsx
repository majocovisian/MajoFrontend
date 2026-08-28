import * as React from "react";
import { Shield, Landmark } from "lucide-react";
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

export function PerfilSecurityData({ profile }: Props) {
  return (
    <div className="space-y-8">
      <div className="space-y-6">
        <div className="flex items-center gap-2 pb-2 border-b-2 border-border">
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
            icon={Shield}
          />
        </div>
      </div>
      <div className="space-y-6">
        <div className="flex items-center gap-2 pb-2 border-b-2 border-emerald-200 dark:border-emerald-800">
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-emerald-600 text-white">
            <Landmark size={14} />
          </div>
          <h3 className="text-xs font-black text-[#004a99] uppercase tracking-widest">
            Datos Bancarios
          </h3>
        </div>
        <div className="space-y-4 pl-1">
          <DetailItem label="Banco" value={profile.banco} icon={Landmark} />
          <DetailItem label="CCI" value={profile.cci} />
        </div>
      </div>
    </div>
  );
}
