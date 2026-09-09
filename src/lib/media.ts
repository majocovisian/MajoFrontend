// src/lib/media.ts

// El backend sirve los archivos estáticos en el puerto 3000
// (independiente del puerto del frontend, que corre en 3001).
const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/api\/?$/, "") ||
  "https://api.majocovisian.es";
const DEFAULT_AVATAR_PATH = "/uploads/images/perfildefault.png";
const DEFAULT_AVATAR_URL = "/images/perfildefault.png";

export function getApiOrigin(): string {
  return API_BASE_URL;
}

/**
 * Construye la URL absoluta de una foto de perfil a partir de la ruta
 * relativa que devuelve el backend (ej: "/uploads/ASISTENCIA/ANDREA.jpeg").
 * Si ya viene una URL absoluta (http/https) la devuelve tal cual.
 * Si no hay ruta, devuelve null para que el consumidor use su fallback
 * (avatar con iniciales).
 */
export function getAvatarUrl(path?: string | null): string | null {
  if (!path) return null;
  if (/^https?:\/\//i.test(path)) return path;
  const normalized = path.startsWith("/") ? path : `/${path}`;
  if (normalized === DEFAULT_AVATAR_PATH) return DEFAULT_AVATAR_URL;
  return `${API_BASE_URL}${normalized}`;
}

/** Iniciales para el fallback del Avatar (ej: "Pedro Pedro" -> "PP") */
export function getInitials(nombre?: string | null): string {
  if (!nombre?.trim()) return "?";
  const partes = nombre.trim().split(/\s+/);
  const primera = partes[0]?.charAt(0) || "";
  const segunda = partes[1]?.charAt(0) || "";
  return (primera + segunda).toUpperCase() || primera.toUpperCase();
}
