// src/features/perfil/components/PerfilSidebar.tsx
import * as React from "react";
import { Camera, Edit2, Save, X, Loader2 } from "lucide-react";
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

const DEFAULT_AVATAR = "/images/Hu.webp";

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
  const isActive = profile.estado?.toLowerCase() === "activo";
  const [imgError, setImgError] = React.useState(false);

  const avatarSrc =
    !imgError && profile.url_foto_perfil
      ? profile.url_foto_perfil.startsWith("http")
        ? profile.url_foto_perfil
        : `http://localhost:3000${profile.url_foto_perfil}`
      : DEFAULT_AVATAR;

  return (
    <div className="p-8 flex flex-col items-center text-center space-y-6 bg-gradient-to-b from-slate-50 to-white h-full">
      {/* Avatar */}
      <div className="w-full max-w-[220px] aspect-square relative rounded-xl overflow-hidden border-4 border-white shadow-lg group">
        <img
          src={avatarSrc}
          alt={`${profile.nombres} ${profile.apellidos}`}
          className="w-full h-full object-cover"
          onError={() => setImgError(true)}
        />
        {isEditing && (
          <button
            onClick={onAvatarClick}
            className="absolute inset-0 flex flex-col items-center justify-center bg-black/50 opacity-0 group-hover:opacity-100 transition-all duration-200 cursor-pointer"
          >
            <Camera className="w-8 h-8 text-white mb-1" />
            <span className="text-[10px] font-bold text-white uppercase tracking-wider">
              Cambiar Foto
            </span>
          </button>
        )}
      </div>

      {/* Nombre y Rol */}
      <div className="space-y-2 w-full">
        <h2 className="text-xl font-black text-slate-900 leading-tight uppercase truncate">
          {profile.nombres} {profile.apellidos}
        </h2>
        <div className="flex flex-col items-center gap-1">
          <Badge
            className={`text-[10px] font-black px-3 py-1 uppercase tracking-wider ${
              isActive
                ? "bg-[#004a99] text-white"
                : "bg-slate-200 text-slate-500"
            }`}
          >
            {roleLabel}
          </Badge>
          {profile.tipo_empleado && (
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              {profile.tipo_empleado.replace(/_/g, " ")}
            </span>
          )}
        </div>
      </div>

      {/* Botones */}
      <div className="w-full pt-2 space-y-2">
        {!isEditing && (
          <Button
            onClick={onAvatarClick}
            variant="outline"
            size="sm"
            className="w-full border-slate-200 text-slate-600 font-bold text-[10px] rounded-lg h-10 uppercase tracking-wider hover:bg-slate-50"
          >
            <Camera className="w-3.5 h-3.5 mr-2" /> Cambiar Foto
          </Button>
        )}

        {isEditing ? (
          <div className="grid gap-2">
            <Button
              onClick={onSaveClick}
              disabled={saveDisabled}
              className="w-full bg-[#004a99] hover:bg-[#003a7a] text-white font-bold text-[10px] rounded-lg h-10 uppercase tracking-wider"
            >
              {saveDisabled ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 mr-2 animate-spin" />{" "}
                  Guardando...
                </>
              ) : (
                <>
                  <Save className="w-3.5 h-3.5 mr-2" /> Guardar Cambios
                </>
              )}
            </Button>
            <Button
              variant="outline"
              onClick={onCancelClick}
              className="w-full border-slate-200 text-slate-600 font-bold text-[10px] rounded-lg h-10 uppercase tracking-wider"
            >
              <X className="w-3.5 h-3.5 mr-2" /> Cancelar
            </Button>
          </div>
        ) : (
          <Button
            variant="outline"
            onClick={onEditClick}
            className="w-full border-[#004a99] text-[#004a99] font-bold text-[10px] rounded-lg h-10 uppercase tracking-wider hover:bg-[#004a99] hover:text-white"
          >
            <Edit2 className="w-3.5 h-3.5 mr-2" /> Editar Perfil
          </Button>
        )}
      </div>

      {/* Info rápida */}
      <div className="w-full pt-4 border-t border-slate-200 space-y-3">
        <div className="flex justify-between items-center">
          <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">
            Estado
          </span>
          <Badge
            variant="outline"
            className={`font-black text-[8px] px-2 py-0.5 uppercase ${
              isActive
                ? "bg-emerald-50 text-emerald-600 border-emerald-200"
                : "bg-red-50 text-red-500 border-red-200"
            }`}
          >
            {isActive ? "● Activo" : "○ Inactivo"}
          </Badge>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">
            Distrito
          </span>
          <span className="text-[10px] font-black text-slate-700 uppercase">
            {profile.distrito || "—"}
          </span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">
            ID Empleado
          </span>
          <span className="text-[10px] font-black text-[#004a99]">
            #{profile.id}
          </span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">
            Ingreso
          </span>
          <span className="text-[10px] font-black text-slate-700">
            {profile.fecha_ingreso || "—"}
          </span>
        </div>
      </div>
    </div>
  );
}
