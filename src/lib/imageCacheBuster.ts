import { getApiOrigin } from "./media";

export function withCacheBuster(url: string | null): string {
  if (!url) return "";
  return getAbsoluteUrl(url);
}

export function getAbsoluteUrl(url: string | null): string {
  if (!url) return "";
  return url.startsWith("http") ? url : `${getApiOrigin()}${url}`;
}
