import * as React from "react";
import { Camera, Edit2, Save, X, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { UserProfile } from "../types/perfil.types";
import { withCacheBuster } from "@/lib/imageCacheBuster";
import { useSessionContext } from "@/features/layout/context/SessionContext";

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

const DEFAULT_AVATAR = "/images/perfildefault.png";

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
  const { photoVersion } = useSessionContext();

  const avatarSrc = React.useMemo(() => {
    if (!profile.url_foto_perfil) return DEFAULT_AVATAR;
    const base = withCacheBuster(profile.url_foto_perfil);
    const separator = base.includes("?") ? "&" : "?";
    return `${base}${separator}pv=${photoVersion}`;
  }, [profile.url_foto_perfil, photoVersion]);

  return (
    <div className="p-8 flex flex-col items-center text-center space-y-6 bg-gradient-to-b from-background to-muted/30 h-full">
      <div className="w-full max-w-[220px] aspect-square relative rounded-xl overflow-hidden border-4 border-background shadow-lg group">
        <img
          src={avatarSrc}
          alt={`${profile.nombres} ${profile.apellidos}`}
          className="w-full h-full object-cover"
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
      <div className="space-y-2 w-full">
        <h2 className="text-xl font-black text-foreground leading-tight uppercase truncate">
          {profile.nombres} {profile.apellidos}
        </h2>
        <div className="flex flex-col items-center gap-1">
          <Badge
            className={`text-[10px] font-black px-3 py-1 uppercase tracking-wider ${
              isActive
                ? "bg-[#004a99] text-white"
                : "bg-muted text-muted-foreground"
            }`}
          >
            {roleLabel}
          </Badge>
          {profile.tipo_empleado && (
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
              {profile.tipo_empleado.replace(/_/g, " ")}
            </span>
          )}
        </div>
      </div>
      <div className="w-full pt-2 space-y-2">
        {!isEditing && (
          <Button
            onClick={onAvatarClick}
            variant="outline"
            size="sm"
            className="w-full border-border text-foreground font-bold text-[10px] rounded-lg h-10 uppercase tracking-wider hover:bg-muted"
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
              className="w-full border-border text-foreground font-bold text-[10px] rounded-lg h-10 uppercase tracking-wider"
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
      <div className="w-full pt-4 border-t border-border space-y-3">
        <div className="flex justify-between items-center">
          <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider">
            Estado
          </span>
          <span
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 font-bold text-[10px] ${
              isActive
                ?  "text-emerald-900 border-emerald-800"
                : "bg-red-200 text-red-900 border-red-400"
            }`}
          >
            {isActive ? "● Activo" : "○ Inactivo"}
          </span>
        </div>
        <div className="flex justify-between items-center"></div>
        <div className="flex justify-between items-center">
          <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider">
            Ingreso
          </span>
          <span className="text-[10px] font-black text-foreground">
            {profile.fecha_ingreso || "—"}
          </span>
        </div>
      </div>
    </div>
  );
}
