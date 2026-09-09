const API_ROOT = (
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "https://api.majocovisian.es"
).replace(/\/api\/?$/, "");

export function getUrlImagen(url: string | null | undefined): string | null {
  if (!url) return null;
  
  if (url.startsWith("http")) return url;
  
  if (url.startsWith("/uploads/")) {
    return `${API_ROOT}${url}`;
  }
  
  return `${API_ROOT}${url}`;
}