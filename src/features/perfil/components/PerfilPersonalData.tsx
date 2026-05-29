import * as React from "react";
import { UserCircle2 } from "lucide-react";
import { UserProfile } from "../types/perfil.types";

interface Props {
  profile: UserProfile;
}

function DetailItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col space-y-1 text-left">
      <label className="text-[9px] font-black text-slate-400 uppercase tracking-tighter">{label}</label>
      <div className="text-sm font-bold text-slate-700 tracking-tight border-b border-slate-100 pb-1 uppercase">
        {value}
      </div>
    </div>
  );
}

export function PerfilPersonalData({ profile }: Props) {
  return (
    <div className="space-y-8 text-left">
      <h3 className="text-xs font-black text-[#004a99] uppercase tracking-widest mb-6 flex items-center gap-2">
        <UserCircle2 className="w-4 h-4" /> Datos Personales
      </h3>
      <div className="space-y-5">
        <DetailItem label="Nombres" value={profile.nombres} />
        <DetailItem label="Apellidos" value={profile.apellidos} />
        <DetailItem label="Documento" value={`${profile.tipoDocumento} ${profile.dni}`} />
        <DetailItem label="Nacionalidad" value={profile.nacionalidad} />
        <DetailItem label="Fecha Nacimiento" value={profile.fechaNacimiento} />
      </div>
    </div>
  );
}
