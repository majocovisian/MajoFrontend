export function withCacheBuster(url: string | null): string {
  if (!url) return "";
  const absoluteUrl = url.startsWith("http")
    ? url
    : `http://localhost:3000${url}`;
  const separator = absoluteUrl.includes("?") ? "&" : "?";
  return `${absoluteUrl}${separator}v=${Date.now()}`;
}

export function getAbsoluteUrl(url: string | null): string {
  if (!url) return "";
  return url.startsWith("http") ? url : `http://localhost:3000${url}`;
}
