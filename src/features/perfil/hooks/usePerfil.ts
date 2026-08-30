import { useState, useEffect, useCallback } from "react";
import { perfilService } from "../services/perfilService";
import { UserProfile, UpdateUsuarioPayload } from "../types/perfil.types";
import { useSessionContext } from "@/features/layout/context/SessionContext";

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
  photoUrl: null,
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

export function usePerfil() {
  const { applyProfileUpdate } = useSessionContext();
  const [profile, setProfile] = useState<UserProfile>(DEFAULT_PROFILE);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProfile = useCallback(async () => {
    try {
      setLoading(true);
      const data = await perfilService.getProfile();
      setProfile(data);
      setError(null);
      applyProfileUpdate({
        nombres: data.nombres,
        apellidos: data.apellidos,
        url_foto_perfil: data.url_foto_perfil,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al cargar perfil");
    } finally {
      setLoading(false);
    }
  }, [applyProfileUpdate]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const updateProfile = useCallback(
    async (data: UpdateUsuarioPayload) => {
      try {
        const updated = await perfilService.updateProfile(data);
        setProfile(updated);
        applyProfileUpdate({
          nombres: updated.nombres,
          apellidos: updated.apellidos,
          url_foto_perfil: updated.url_foto_perfil,
        });
        return updated;
      } catch (err) {
        throw err instanceof Error
          ? err
          : new Error("Error al actualizar perfil");
      }
    },
    [applyProfileUpdate],
  );

  const uploadFoto = useCallback(
    async (file: File) => {
      try {
        const updated = await perfilService.uploadFoto(file);
        setProfile(updated);
        applyProfileUpdate({ url_foto_perfil: updated.url_foto_perfil });
        return updated;
      } catch (err) {
        throw err instanceof Error ? err : new Error("Error al subir foto");
      }
    },
    [applyProfileUpdate],
  );

  return {
    profile,
    loading,
    error,
    updateProfile,
    uploadFoto,
    refetch: fetchProfile,
  };
}
