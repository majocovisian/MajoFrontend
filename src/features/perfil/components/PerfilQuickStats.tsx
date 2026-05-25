import * as React from "react";
import { UserProfile } from "../types/perfil.types";

interface Props {
  profile: UserProfile;
}

function StatItem({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <div className="space-y-1 text-left">
      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none">{label}</p>
      <p className="text-xl font-black text-slate-800 leading-none uppercase">{value}</p>
      <p className="text-[9px] font-bold text-[#00a3e0] uppercase">{sub}</p>
    </div>
  );
}

export function PerfilQuickStats({ profile }: Props) {
  return (
    <div className="p-8 border-b border-slate-200 bg-white">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <StatItem label="Antigüedad" value={profile.antiguedad} sub="Desde Contratación" />
        <StatItem label="Departamento" value={profile.departamento} sub="Área Operativa" />
        <StatItem label="Régimen" value={profile.regimen} sub="Jornada Completa" />
      </div>
    </div>
  );
}
