import * as React from "react";
import { Camera, Edit2, Save, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { UserProfile } from "../types/perfil.types";

interface Props {
  profile: UserProfile;
  roleLabel: string;
  isEditing?: boolean;
  saveDisabled?: boolean;
  onAvatarClick?: () => void;
  onEditClick?: () => void;
  onSaveClick?: () => void;
  onCancelClick?: () => void;
}

export function PerfilSidebar({
  profile,
  roleLabel,
  isEditing,
  saveDisabled,
  onAvatarClick,
  onEditClick,
  onSaveClick,
  onCancelClick,
}: Props) {
  return (
    <div className="border-r border-slate-200 p-8 flex flex-col items-center text-center space-y-6 bg-slate-50/30 h-full">
      <div className="w-full max-w-[240px] aspect-square relative rounded-md overflow-hidden border-2 border-slate-200">
        <img
          src={profile.avatarUrl}
          alt={profile.nombres}
          className="w-full h-full object-cover"
        />
        <div className="absolute bottom-0 left-0 right-0 bg-black/60 backdrop-blur-sm p-2">
          <p className="text-[10px] font-bold text-white uppercase tracking-widest">Foto de Perfil</p>
        </div>
      </div>

      <div className="space-y-2">
        <h2 className="text-2xl font-black text-slate-900 leading-tight uppercase">
          {profile.nombres}
          <br />
          {profile.apellidos}
        </h2>
        <p className="text-xs font-bold text-[#0061bd] uppercase tracking-tighter">{roleLabel}</p>
      </div>

      <div className="w-full pt-4 space-y-2">
        <Button
          onClick={onAvatarClick}
          className="w-full bg-[#004a99] hover:bg-[#003a7a] text-white font-bold text-xs rounded-md h-11 uppercase tracking-tighter transition-none"
        >
          <Camera className="w-4 h-4 mr-2" /> Cambiar Imagen
        </Button>

        {isEditing ? (
          <div className="grid gap-2">
            <Button
              onClick={onSaveClick}
              disabled={saveDisabled}
              className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-md h-11 uppercase tracking-tighter transition-none"
            >
              <Save className="w-4 h-4 mr-2" /> Guardar Cambios
            </Button>
            <Button
              variant="outline"
              onClick={onCancelClick}
              className="w-full border-slate-200 text-slate-600 font-bold text-xs rounded-md h-11 uppercase tracking-tighter transition-none"
            >
              <X className="w-4 h-4 mr-2" /> Cancelar
            </Button>
          </div>
        ) : (
          <Button
            variant="outline"
            onClick={onEditClick}
            className="w-full border-slate-200 text-slate-600 font-bold text-xs rounded-md h-11 uppercase tracking-tighter transition-none"
          >
            <Edit2 className="w-4 h-4 mr-2" /> Editar Información
          </Button>
        )}
      </div>

      <div className="w-full pt-6 border-t border-slate-200 flex flex-col gap-4 text-left">
        <div className="flex justify-between items-center px-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase">Estado:</span>
          <Badge variant="outline" className="bg-green-50 text-green-600 border-green-200 font-black text-[9px] px-2 py-0">
            {profile.estado}
          </Badge>
        </div>
        <div className="flex justify-between items-center px-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase">Sede:</span>
          <span className="text-[10px] font-black text-slate-700 uppercase">{profile.sede}</span>
        </div>
        <div className="flex justify-between items-center px-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase">ID:</span>
          <span className="text-[10px] font-black text-slate-700 uppercase">#{profile.id}</span>
        </div>
      </div>
    </div>
  );
}
