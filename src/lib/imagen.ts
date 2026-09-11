import { BACKEND_URL } from "@/lib/config";

export function getUrlImagen(url: string | null | undefined): string | null {
  if (!url) return null;

  return `${BACKEND_URL}${url}`;
}