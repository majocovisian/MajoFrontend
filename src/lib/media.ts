import { BACKEND_URL } from './config';

const API_BASE_URL = BACKEND_URL.replace(/\/api\/?$/, ""); 
const DEFAULT_AVATAR_PATH = "/uploads/images/perfildefault.png";
const DEFAULT_AVATAR_URL = "/images/perfildefault.png";

export function getApiOrigin(): string {
  return API_BASE_URL;
}

export function getAvatarUrl(path?: string | null): string | null {
  if (!path) return null;
  if (/^(https?|blob|data):/i.test(path)) return path;
  const normalized = path.startsWith("/") ? path : `/${path}`;
  if (normalized === DEFAULT_AVATAR_PATH) return DEFAULT_AVATAR_URL;
  return `${API_BASE_URL}${normalized}`;
}

export function getInitials(nombre?: string | null): string {
  if (!nombre?.trim()) return "?";
  const partes = nombre.trim().split(/\s+/);
  const primera = partes[0]?.charAt(0) || "";
  const segunda = partes[1]?.charAt(0) || "";
  return (primera + segunda).toUpperCase() || primera.toUpperCase();
}

/** Primera letra del nombre + primera letra del apellido (campos separados). */
export function getInitialsFromNombreApellido(
  nombres?: string | null,
  apellidos?: string | null,
): string {
  const inicialNombre = nombres?.trim().charAt(0) || "";
  const inicialApellido = apellidos?.trim().charAt(0) || "";
  return (inicialNombre + inicialApellido).toUpperCase() || "?";
}
