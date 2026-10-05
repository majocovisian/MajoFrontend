import { API_BASE_URL } from "@/lib/config";

const TAB_KEY = "majo:tab-session";
const CHANNEL_NAME = "majo:session";
const PING_TIMEOUT_MS = 400;
const EXPIRY_CHECK_MS = 15_000;

type EndReason = "expirada";

function decodeExp(token: string): number | null {
  try {
    const payload = token.split(".")[1];
    const json = atob(payload.replace(/-/g, "+").replace(/_/g, "/"));
    const exp = JSON.parse(json)?.exp;
    return typeof exp === "number" ? exp : null;
  } catch {
    return null;
  }
}

export function isTokenExpired(): boolean {
  const token = window.localStorage.getItem("token");
  if (!token) return false;
  const exp = decodeExp(token);
  return exp !== null && exp * 1000 <= Date.now();
}

export function markTabSession(): void {
  try {
    window.sessionStorage.setItem(TAB_KEY, "1");
  } catch {
    void 0;
  }
}

function hasTabSession(): boolean {
  try {
    return window.sessionStorage.getItem(TAB_KEY) === "1";
  } catch {
    return true;
  }
}

function clearAuthStorage(): void {
  const isLocalhost =
    window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1";
  const domain = isLocalhost ? "" : "; domain=.majocovisian.es";
  window.localStorage.removeItem("token");
  window.localStorage.removeItem("userRole");
  window.localStorage.removeItem("authUser");
  document.cookie = `token=; path=/${domain}; max-age=0`;
}

export function endSession(reason?: EndReason): void {
  if (window.location.pathname.startsWith("/login")) return;
  clearAuthStorage();
  void fetch(`${API_BASE_URL}/auth/logout`, {
    method: "POST",
    credentials: "include",
    keepalive: true,
  }).catch(() => undefined);
  window.location.replace(reason ? `/login?sesion=${reason}` : "/login");
}

function otherTabAlive(channel: BroadcastChannel): Promise<boolean> {
  return new Promise((resolve) => {
    const timer = window.setTimeout(() => resolve(false), PING_TIMEOUT_MS);
    const onMessage = (e: MessageEvent) => {
      if (e.data !== "pong") return;
      window.clearTimeout(timer);
      channel.removeEventListener("message", onMessage);
      resolve(true);
    };
    channel.addEventListener("message", onMessage);
    channel.postMessage("ping");
  });
}

export function startSessionGuard(): () => void {
  const hasToken = Boolean(window.localStorage.getItem("token"));
  const channel =
    typeof BroadcastChannel !== "undefined"
      ? new BroadcastChannel(CHANNEL_NAME)
      : null;
  let disposed = false;

  const checkExpiry = () => {
    if (!disposed && isTokenExpired()) endSession("expirada");
  };

  channel?.addEventListener("message", (e) => {
    if (e.data === "ping" && hasTabSession()) channel.postMessage("pong");
  });

  if (hasToken && !hasTabSession()) {
    if (!channel) {
      markTabSession();
    } else {
      void otherTabAlive(channel).then((alive) => {
        if (disposed) return;
        if (alive) markTabSession();
        else endSession();
      });
    }
  }

  checkExpiry();
  const interval = window.setInterval(checkExpiry, EXPIRY_CHECK_MS);
  const onVisible = () => {
    if (document.visibilityState === "visible") checkExpiry();
  };
  document.addEventListener("visibilitychange", onVisible);
  window.addEventListener("focus", checkExpiry);
  document.addEventListener("pointerdown", checkExpiry, true);

  return () => {
    disposed = true;
    window.clearInterval(interval);
    document.removeEventListener("visibilitychange", onVisible);
    window.removeEventListener("focus", checkExpiry);
    document.removeEventListener("pointerdown", checkExpiry, true);
    channel?.close();
  };
}
