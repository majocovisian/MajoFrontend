import * as React from "react";
import { Shield } from "lucide-react";
import { UserProfile } from "../types/perfil.types";

interface Props {
  profile: UserProfile;
}

function DetailItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col space-y-1 text-left">
      <label className="text-[9px] font-black text-slate-400 uppercase tracking-tighter">{label}</label>
      <div className="text-sm font-bold text-slate-700 tracking-tight border-b border-slate-100 pb-1">
        {value}
      </div>
    </div>
  );
}

export function PerfilSecurityData({ profile }: Props) {
  return (
    <div className="space-y-8 text-left">
      <h3 className="text-xs font-black text-[#004a99] uppercase tracking-widest mb-6 flex items-center gap-2">
        <Shield className="w-4 h-4" /> Seguridad de Cuenta
      </h3>
      <div className="space-y-5">
        <DetailItem label="Usuario Sistema" value={profile.usuarioSistema} />
        <DetailItem label="Email Corporativo" value={profile.emailCorporativo} />
        <DetailItem label="Banco" value={profile.banco} />
        <DetailItem label="CCI" value={profile.cci} />
        <DetailItem label="Último Acceso" value={profile.ultimoAcceso} />
      </div>
    </div>
  );
}
