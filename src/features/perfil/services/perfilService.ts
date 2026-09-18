// src/features/perfil/services/perfilService.ts
import api from "@/lib/api";
import type { UserProfile, UpdateUsuarioPayload } from "../types/perfil.types";

const DEFAULT_AVATAR_URL = "/images/perfildefault.png";

// ✅ Tolerante: funciona con response completa de Axios o ya desempaquetada
const unwrap = (res: any) =>
  res && typeof res === "object" && "status" in res && "data" in res
    ? res.data
    : res;

// ✅✅ FUENTE DE VERDAD: la sesión del backend (cookie) vía /auth/me.
// localStorage queda SOLO como fallback de último recurso.
async function getSessionEmployeeId(): Promise<number> {
  try {
    const me = unwrap(await api.get("/auth/me"));
    const id = Number(me?.id_empleado ?? me?.id);
    if (id) return id;
  } catch {
    /* usar fallback */
  }
  try {
    const stored = JSON.parse(localStorage.getItem("authUser") || "null");
    return Number(stored?.id_empleado || stored?.id) || 1;
  } catch {
    return 1;
  }
}

function mapResponse(data: any): UserProfile {
  return {
    id: data.id,
    usuario: data.usuario ?? "",
    correo_empresarial: data.correo_empresarial,
    estado: data.estado ?? "activo",
    ultimo_login: data.ultimo_login,
    creado_en: data.creado_en ?? "",
    nombres: data.nombres ?? "",
    apellidos: data.apellidos ?? "",
    fecha_nacimiento: data.fecha_nacimiento,
    direccion: data.direccion,
    url_foto_perfil: data.url_foto_perfil || DEFAULT_AVATAR_URL,
    photoUrl: data.url_foto_perfil || data.photoUrl || DEFAULT_AVATAR_URL,
    nacionalidad: data.nacionalidad,
    distrito: data.distrito,
    fecha_ingreso: data.fecha_ingreso ?? "",
    correo_personal: data.correo_personal,
    telefono: data.telefono,
    whatsapp: data.whatsapp,
    telefono_emergencia: data.telefono_emergencia,
    contacto_emergencia: data.contacto_emergencia,
    tipo_documento: data.tipo_documento,
    numero_documento: data.numero_documento,
    fecha_emision: data.fecha_emision,
    fecha_vencimiento: data.fecha_vencimiento,
    banco: data.banco,
    numero_cuenta: data.numero_cuenta,
    cci: data.cci,
    tipo_moneda: data.tipo_moneda,
    rol: data.rol ?? "",
    campana: data.campana,
    tipo_empleado: data.tipo_empleado,
    horario: data.horario,
    practicante: data.practicante ?? null,
    hijos: data.hijos ?? [],
  };
}

export const perfilService = {
  getProfile: async (): Promise<UserProfile> => {
    const id = await getSessionEmployeeId();
    const res = unwrap(await api.get(`/usuarios/${id}`));
    return mapResponse(res);
  },

  updateProfile: async (payload: UpdateUsuarioPayload): Promise<UserProfile> => {
    const id = await getSessionEmployeeId();
    const res = unwrap(await api.patch(`/usuarios/${id}`, payload));
    return mapResponse(res);
  },

  uploadFoto: async (
    file: File,
  ): Promise<{ profile: UserProfile | null; url: string | null }> => {
    const id = await getSessionEmployeeId();
    const formData = new FormData();
    formData.append("foto", file);
    const res = unwrap(await api.post(`/usuarios/${id}/foto`, formData));

    // ✅ Caso A: el backend devuelve el usuario completo (o envuelto en { usuario })
    const user = res?.usuario ?? (res?.id ? res : null);
    if (user) return { profile: mapResponse(user), url: null };

    // ✅ Caso B: el backend devuelve solo { url }
    return { profile: null, url: res?.url ?? res?.url_foto_perfil ?? null };
  },

  deleteFoto: async (): Promise<UserProfile> => {
    const id = await getSessionEmployeeId();
    const res = unwrap(
      await api.patch(`/usuarios/${id}`, { url_foto_perfil: null }),
    );
    return mapResponse(res);
  },
};