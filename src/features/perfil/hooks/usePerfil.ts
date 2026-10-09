
import { useState, useEffect, useCallback } from "react";
import { perfilService } from "../services/perfilService";
import type { UserProfile, UpdateUsuarioPayload } from "../types/perfil.types";
import { useSessionContext } from "@/features/layout/context/SessionContext";

const DEFAULT_PROFILE: UserProfile = {
  id: "", usuario: "", correo_empresarial: null, estado: "activo",
  ultimo_login: null, creado_en: "", nombres: "", apellidos: "",
  fecha_nacimiento: null, direccion: null, url_foto_perfil: null,
  photoUrl: null, nacionalidad: null, distrito: null, fecha_ingreso: "",
  correo_personal: null, telefono: null, whatsapp: null,
  telefono_emergencia: null, contacto_emergencia: null,
  tipo_documento: null, numero_documento: null, fecha_emision: null,
  fecha_vencimiento: null, banco: null, numero_cuenta: null, cci: null,
  tipo_moneda: null, rol: "", campana: null, tipo_empleado: null,
  horario: null, practicante: null, hijos: [],
};

function syncLocalSession(data: UserProfile): void {
  try {
    const stored = JSON.parse(localStorage.getItem("authUser") || "null");
    if (!stored) return;
    stored.id = data.id;
    stored.id_empleado = data.id;
    if (data.nombres) stored.nombre = data.nombres;
    if (data.apellidos) stored.apellidos = data.apellidos;
    if (data.url_foto_perfil) stored.photoUrl = data.url_foto_perfil;
    if (data.rol) stored.rol = (data.rol || "").toLowerCase();
    localStorage.setItem("authUser", JSON.stringify(stored));
    localStorage.setItem("userRole", (data.rol || "").toLowerCase());
  } catch {
    /* nunca bloquear por esto */
  }
}

export function usePerfil() {
  const { applyProfileUpdate } = useSessionContext();
  const [profile, setProfile] = useState<UserProfile>(DEFAULT_PROFILE);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProfile = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await perfilService.getProfile();
      setProfile(data);
      applyProfileUpdate({
        nombres: data.nombres,
        apellidos: data.apellidos,
        url_foto_perfil: data.url_foto_perfil,
      });
      syncLocalSession(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al cargar perfil");
    } finally {
      setLoading(false);
    }
  }, [applyProfileUpdate]);

  // ✅ Al montar, en cada cambio de sesión, o cuando se actualiza la foto en tiempo real:
  useEffect(() => {
    fetchProfile();
    const handleFotoActualizada = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      const stored = JSON.parse(localStorage.getItem("authUser") || "null");
      const currentId = stored?.id_empleado ?? stored?.id;
      if (detail?.id && String(currentId) === String(detail.id)) {
        if (detail.url_foto_perfil !== undefined) {
          setProfile((prev) => ({
            ...prev,
            url_foto_perfil: detail.url_foto_perfil || "/images/perfildefault.png",
            photoUrl: detail.url_foto_perfil || "/images/perfildefault.png",
          }));
        }
      }
    };

    window.addEventListener("majo:session-change", fetchProfile);
    window.addEventListener("majo:foto-actualizada", handleFotoActualizada);
    return () => {
      window.removeEventListener("majo:session-change", fetchProfile);
      window.removeEventListener("majo:foto-actualizada", handleFotoActualizada);
    };
  }, [fetchProfile]);

  // ✅✅ Guardar: usa la respuesta si es completa; si no, refetch silencioso (SIN reload)
  const updateProfile = useCallback(
    async (data: UpdateUsuarioPayload) => {
      const updated = await perfilService.updateProfile(data);
      if (updated?.id) {
        setProfile(updated);
        applyProfileUpdate({
          nombres: updated.nombres,
          apellidos: updated.apellidos,
          url_foto_perfil: updated.url_foto_perfil,
        });
        syncLocalSession(updated);
      } else {
        await fetchProfile();
      }
      return updated;
    },
    [applyProfileUpdate, fetchProfile],
  );

  // ✅✅ Foto: actualiza estado + contexto al instante (SIN reload)
  const uploadFoto = useCallback(
    async (file: File) => {
      const { profile: updated, url } = await perfilService.uploadFoto(file);

      if (updated?.id) {
        // ✅ Backend devolvió el perfil completo
        setProfile(updated);
        applyProfileUpdate({ url_foto_perfil: updated.url_foto_perfil });
      } else if (url) {
        // ✅✅ Backend devolvió solo la URL → la fusionamos AL INSTANTE
        // (la imagen del contenedor, sidebar y navbar cambian ya)
        setProfile((prev) => ({ ...prev, url_foto_perfil: url, photoUrl: url }));
        applyProfileUpdate({ url_foto_perfil: url });
      } else {
        // ✅ Backend no devolvió nada útil → refetch silencioso
        await fetchProfile();
      }
    },
    [applyProfileUpdate, fetchProfile],
  );

  // ✅✅ Eliminar foto: vuelve al perfildefault.png, sin reload
  const deleteFoto = useCallback(async () => {
    const updated = await perfilService.deleteFoto();
    if (updated?.id) {
      setProfile(updated);
      applyProfileUpdate({ url_foto_perfil: updated.url_foto_perfil });
      syncLocalSession(updated);
    } else {
      await fetchProfile();
    }
    return updated;
  }, [applyProfileUpdate, fetchProfile]);

  return { profile, loading, error, updateProfile, uploadFoto, deleteFoto, refetch: fetchProfile };
}