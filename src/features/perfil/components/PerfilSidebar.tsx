import { EtiquetaVendedorVodafone } from "@/components/shared/EtiquetaVendedorVodafone";
import * as React from "react";
import { Camera, Edit2, Save, X, Loader2, Trash2 } from "lucide-react";
import { UserProfile } from "@/types/perfil.types";
import { withCacheBuster } from "@/lib/imageCacheBuster";
import { useSessionContext } from "@/features/layout/context/SessionContext";

interface Props {
  profile: UserProfile;
  roleLabel: string;
  isEditing?: boolean;
  saveDisabled?: boolean;
  deletingAvatar?: boolean;
  onAvatarClick?: () => void;
  onDeleteAvatarClick?: () => void;
  onEditClick?: () => void;
  onSaveClick?: () => void;
  onCancelClick?: () => void;
}

const DEFAULT_AVATAR = "/images/perfildefault.png";

export const PerfilSidebar = React.memo(function PerfilSidebar({
  profile,
  roleLabel,
  isEditing,
  saveDisabled,
  deletingAvatar,
  onAvatarClick,
  onDeleteAvatarClick,
  onEditClick,
  onSaveClick,
  onCancelClick,
}: Props){
  const { photoVersion } = useSessionContext();

  const avatarSrc = React.useMemo(() => {
    if (!profile.url_foto_perfil) return DEFAULT_AVATAR;
    const base = withCacheBuster(profile.url_foto_perfil);
    const separator = base.includes("?") ? "&" : "?";
    return `${base}${separator}pv=${photoVersion}`;
  }, [profile.url_foto_perfil, photoVersion]);

  const hasCustomPhoto = Boolean(
    profile.url_foto_perfil && !profile.url_foto_perfil.includes("perfildefault"),
  );

  const tipoEmpleadoLabel = profile.tipo_empleado
    ? profile.tipo_empleado.replace(/_/g, " ")
    : null;
  const showRoleLabel =
    roleLabel &&
    roleLabel.trim().toLowerCase() !==
      (tipoEmpleadoLabel || "").trim().toLowerCase();

  return (
    <div className="p-8 flex flex-col items-center text-center space-y-6 bg-gradient-to-b from-background to-muted/30 h-full">
      <div className="w-full max-w-[220px] aspect-square relative group">
        <div className="relative w-full h-full rounded-xl overflow-hidden border-4 border-background shadow-lg">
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
        {hasCustomPhoto && (
          <button
            type="button"
            onClick={onDeleteAvatarClick}
            disabled={deletingAvatar}
            title="Eliminar foto de perfil"
            className={`absolute -top-2 -right-2 z-10 flex h-8 w-8 items-center justify-center rounded-full border-2 border-background bg-red-600 text-white shadow-md transition-opacity duration-200 hover:bg-red-700 disabled:opacity-60 ${
              deletingAvatar ? "opacity-100" : "opacity-0 group-hover:opacity-100"
            }`}
          >
            {deletingAvatar ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Trash2 className="w-4 h-4" />
            )}
          </button>
        )}
      </div>

      <div className="space-y-2 w-full">
        <h2 className="text-2xl font-black text-foreground leading-tight uppercase truncate">
          {profile.nombres} {profile.apellidos}
        </h2>
        <EtiquetaVendedorVodafone id={profile.id} />
        <div className="flex flex-col items-center gap-2">
          {tipoEmpleadoLabel && (
            <div className="px-4 py-1.5 rounded-full bg-[#004a99] text-white font-bold text-sm uppercase tracking-wider shadow-md">
              {tipoEmpleadoLabel}
            </div>
          )}
          {showRoleLabel && (
            <span className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
              {roleLabel}
            </span>
          )}
        </div>
      </div>

      <div className="w-full pt-2 space-y-3">
        {!isEditing && (
          <button
            onClick={onAvatarClick}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border-2 border-border bg-background hover:bg-muted transition-colors duration-200 font-bold text-sm uppercase tracking-wide"
          >
            <Camera className="w-4 h-4" />
            Cambiar Foto
          </button>
        )}

        {isEditing ? (
          <div className="grid gap-2">
            <button
              onClick={onSaveClick}
              disabled={saveDisabled}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#004a99] hover:bg-[#003a7a] text-white font-bold text-sm uppercase tracking-wide transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {saveDisabled ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Guardando...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  Guardar Cambios
                </>
              )}
            </button>
            <button
              onClick={onCancelClick}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border-2 border-border bg-background hover:bg-muted text-foreground font-bold text-sm uppercase tracking-wide transition-colors duration-200"
            >
              <X className="w-4 h-4" />
              Cancelar
            </button>
          </div>
        ) : (
          <button
            onClick={onEditClick}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-[#004a99] text-white shadow-sm hover:bg-[#0061bd] font-bold text-sm uppercase tracking-wide transition-colors duration-200"
          >
            <Edit2 className="w-4 h-4" />
            Editar Perfil
          </button>
        )}
      </div>

      <div className="w-full pt-4 border-t border-border space-y-3">
        <div className="flex justify-between items-center">
          <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
            Estado
          </span>
          <span
            className="inline-flex items-center rounded-full px-3 py-1 font-bold text-sm shadow-md"
            style={{ backgroundColor: "#22c55e", color: "white" }}
          >
            ● Activo
          </span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
            Ingreso
          </span>
          <span className="text-sm font-black text-foreground">
            {profile.fecha_ingreso || "—"}
          </span>
        </div>
      </div>
    </div>
  );
});
