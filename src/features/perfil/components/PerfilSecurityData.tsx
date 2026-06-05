import * as React from "react";
import { Shield, Lock, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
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

      <div className="bg-slate-50 p-6 rounded-md border border-slate-200">
        <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Acciones de Cuenta</h4>
        <div className="flex gap-2">
          <Button size="sm" variant="outline" className="flex-1 border-slate-300 text-slate-700 font-bold text-[10px] h-9 rounded-md uppercase">
             <Lock className="w-3 h-3 mr-2" /> Seguridad
          </Button>
          <Button size="sm" variant="outline" className="flex-1 border-red-200 text-red-600 hover:bg-red-50 font-bold text-[10px] h-9 rounded-md uppercase">
             <LogOut className="w-3 h-3 mr-2" /> Cerrar Sesión
          </Button>
        </div>
      </div>
    </div>
  );
}
