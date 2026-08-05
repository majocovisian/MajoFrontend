// src/features/perfil/hooks/usePerfil.ts
import { useState, useEffect, useCallback } from "react";
import { perfilService } from "../services/perfilService";
import { UserProfile, UpdateUsuarioPayload } from "../types/perfil.types";

const DEFAULT_PROFILE: UserProfile = {
  id: "",
  usuario: "",
  correo_empresarial: null,
  estado: "activo",
  ultimo_login: null,
  creado_en: "",
  nombres: "",
  apellidos: "",
  fecha_nacimiento: null,
  direccion: null,
  url_foto_perfil: null,
  nacionalidad: null,
  distrito: null,
  fecha_ingreso: "",
  correo_personal: null,
  telefono: null,
  whatsapp: null,
  telefono_emergencia: null,
  contacto_emergencia: null,
  tipo_documento: null,
  numero_documento: null,
  fecha_emision: null,
  fecha_vencimiento: null,
  banco: null,
  numero_cuenta: null,
  cci: null,
  tipo_moneda: null,
  rol: "",
  campana: null,
  tipo_empleado: null,
  horario: null,
  practicante: null,
  hijos: [],
};

/**
 * Sincroniza la foto de perfil y datos del usuario autenticado
 * en localStorage para que el sidebar/navbar del layout la reflejen.
 */
function syncAuthUserInStorage(profile: UserProfile) {
  if (typeof window === "undefined") return;

  const storedUser = window.localStorage.getItem("authUser");
  if (!storedUser) return;

  try {
    const authUser = JSON.parse(storedUser);
    let changed = false;

    // Actualizar photoUrl con la URL absoluta de la foto
    if (profile.url_foto_perfil) {
      const absoluteUrl = profile.url_foto_perfil.startsWith("http")
        ? profile.url_foto_perfil
        : `http://localhost:3000${profile.url_foto_perfil}`;

      if (authUser.photoUrl !== absoluteUrl) {
        authUser.photoUrl = absoluteUrl;
        changed = true;
      }
    }

    // Actualizar nombre completo si está disponible
    const fullName = `${profile.nombres} ${profile.apellidos}`.trim();
    if (fullName && authUser.nombre !== fullName) {
      authUser.nombre = fullName;
      changed = true;
    }

    if (changed) {
      window.localStorage.setItem("authUser", JSON.stringify(authUser));
      // Disparar evento para que useLayoutSession se actualice
      window.dispatchEvent(new Event("majo:session-change"));
    }
  } catch {
    // Silenciar errores de parseo
  }
}

export function usePerfil() {
  const [profile, setProfile] = useState<UserProfile>(DEFAULT_PROFILE);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProfile = useCallback(async () => {
    try {
      setLoading(true);
      const data = await perfilService.getProfile();
      setProfile(data);
      setError(null);
      // Sincronizar foto y nombre con el layout
      syncAuthUserInStorage(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al cargar perfil");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const updateProfile = useCallback(async (data: UpdateUsuarioPayload) => {
    try {
      const updated = await perfilService.updateProfile(data);
      setProfile(updated);
      syncAuthUserInStorage(updated);
      return updated;
    } catch (err) {
      throw err instanceof Error
        ? err
        : new Error("Error al actualizar perfil");
    }
  }, []);

  const uploadFoto = useCallback(async (file: File) => {
    try {
      const updated = await perfilService.uploadFoto(file);
      setProfile(updated);
      syncAuthUserInStorage(updated);
      return updated;
    } catch (err) {
      throw err instanceof Error ? err : new Error("Error al subir foto");
    }
  }, []);

  return {
    profile,
    loading,
    error,
    updateProfile,
    uploadFoto,
    refetch: fetchProfile,
  };
}
