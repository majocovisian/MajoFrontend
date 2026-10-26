import { BACKEND_URL } from './config';

const API_BASE_URL = BACKEND_URL.replace(/\/api\/?$/, ""); 
const DEFAULT_AVATAR_PATH = "/uploads/images/perfildefault.png";
const DEFAULT_AVATAR_URL = "/images/perfildefault.png";

export function getApiOrigin(): string {
  return API_BASE_URL;
}

export function getAvatarUrl(path?: string | null, photoVersion?: number): string | null {
  if (!path) return null;
  if (/^(https?|blob|data):/i.test(path)) return path;
  const normalized = path.startsWith("/") ? path : `/${path}`;
  let base = normalized === DEFAULT_AVATAR_PATH ? DEFAULT_AVATAR_URL : `${API_BASE_URL}${normalized}`;
  if (photoVersion) {
    const separator = base.includes("?") ? "&" : "?";
    base = `${base}${separator}pv=${photoVersion}`;
  }
  return base;
}

export function getInitials(nombre?: string | null): string {
  if (!nombre?.trim()) return "?";
  const partes = nombre.trim().split(/\s+/);
  const primera = partes[0]?.charAt(0) || "";
  const segunda = partes[1]?.charAt(0) || "";
  return (primera + segunda).toUpperCase() || primera.toUpperCase();
}

export function getInitialsFromNombreApellido(
  nombres?: string | null,
  apellidos?: string | null,
): string {
  const inicialNombre = nombres?.trim().charAt(0) || "";
  const inicialApellido = apellidos?.trim().charAt(0) || "";
  return (inicialNombre + inicialApellido).toUpperCase() || "?";
}
