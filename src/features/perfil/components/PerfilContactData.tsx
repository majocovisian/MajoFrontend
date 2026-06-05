import * as React from "react";
import { Phone } from "lucide-react";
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

export function PerfilContactData({ profile }: Props) {
  return (
    <div className="space-y-8 text-left">
      <h3 className="text-xs font-black text-[#004a99] uppercase tracking-widest mb-6 flex items-center gap-2">
        <Phone className="w-4 h-4" /> Contacto
      </h3>
      <div className="space-y-5">
        <DetailItem label="Teléfono" value={profile.telefono} />
        <DetailItem label="Email Personal" value={profile.emailPersonal} />
        <DetailItem label="Dirección" value={profile.direccion} />
        <DetailItem label="Ciudad / País" value={`${profile.ciudad} · ${profile.pais}`} />
      </div>
    </div>
  );
}
