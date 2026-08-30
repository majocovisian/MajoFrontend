// src/features/perfil/services/perfilService.ts
import api from "@/lib/api";
import { UserProfile, UpdateUsuarioPayload } from "../types/perfil.types";

const DEFAULT_AVATAR_URL = "/images/perfildefault.png";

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
    practicante: data.practicante,
    hijos: data.hijos ?? [],
  };
}

function getEmployeeId(): number {
  if (typeof window === "undefined") return 1;
  const storedUser = window.localStorage.getItem("authUser");
  if (!storedUser) return 1;
  try {
    const authUser = JSON.parse(storedUser);
    return Number(authUser.id_empleado || authUser.id) || 1;
  } catch {
    return 1;
  }
}

export const perfilService = {
  getProfile: async (): Promise<UserProfile> => {
    const id = getEmployeeId();
    const data = await api.get(`/usuarios/${id}`);
    return mapResponse(data);
  },

  updateProfile: async (
    payload: UpdateUsuarioPayload,
  ): Promise<UserProfile> => {
    const id = getEmployeeId();
    const data = await api.patch(`/usuarios/${id}`, payload);
    return mapResponse(data);
  },

  uploadFoto: async (file: File): Promise<UserProfile> => {
    const id = getEmployeeId();
    const formData = new FormData();
    formData.append("foto", file);

    // ✅ CORRECCIÓN: Sin headers manuales. Axios detecta FormData automáticamente
    const data = (await api.post(`/usuarios/${id}/foto`, formData)) as any;

    return mapResponse(data.usuario);
  },
};
