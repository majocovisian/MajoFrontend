// src/lib/socket.ts
import { io, Socket } from "socket.io-client";

// ✅ URL normalizada (sin barra final) → evita namespaces inválidos "//banos"
const SOCKET_URL = (
  process.env.NEXT_PUBLIC_SOCKET_URL || "https://api.majocovisian.es"
).replace(/\/+$/, "");

function getToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return (
      localStorage.getItem("token") ||
      localStorage.getItem("accessToken") ||
      localStorage.getItem("access_token") ||
      JSON.parse(localStorage.getItem("authUser") || "null")?.token ||
      null
    );
  } catch {
    return null;
  }
}

// ✅ Opciones con token FRESCO: se lee al conectar, no al importar el módulo
const buildOptions = () => ({
  transports: ["websocket", "polling"],
  withCredentials: false,
  reconnection: true,
  reconnectionDelay: 1000,
  reconnectionDelayMax: 10_000,
  reconnectionAttempts: 10,
  auth: { token: getToken() },
  query: { token: getToken() },
});

// ✅ Cache por socket: si cambia el usuario (token distinto),
// mata el socket viejo y crea uno nuevo con la identidad correcta.
const cache = new Map<string, { socket: Socket; token: string | null }>();

function conectar(
  clave: string,
  url: string,
  onCreate?: (s: Socket) => void,
): Socket {
  const token = getToken();
  const prev = cache.get(clave);
  if (prev && prev.token === token) return prev.socket;
  if (prev) {
    prev.socket.removeAllListeners();
    prev.socket.disconnect();
    cache.delete(clave);
  }
  const socket = io(url, buildOptions());
  socket.on("connect_error", (err) => {
    console.error(`[socket:${clave}] error de conexión:`, err.message);
  });
  onCreate?.(socket);
  cache.set(clave, { socket, token });
  return socket;
}

// ─── Getters (SOLO para módulos NO-CHAT) ──

export const getSocket = (): Socket | null =>
  typeof window === "undefined"
    ? null
    : conectar("asistencia", `${SOCKET_URL}/asistencia`);

export const getSocketAsistencia = (): Socket | null => getSocket();

export const getSocketHorarios = (): Socket | null =>
  typeof window === "undefined"
    ? null
    : conectar("horarios", `${SOCKET_URL}/horarios`);

export const getSocketFeriados = (): Socket | null =>
  typeof window === "undefined"
    ? null
    : conectar("feriados", `${SOCKET_URL}/feriados`);

export const getSocketEstadisticas = (): Socket | null =>
  typeof window === "undefined"
    ? null
    : conectar("estadisticas", `${SOCKET_URL}/estadisticas`);

export const getSocketBanos = (): Socket | null =>
  typeof window === "undefined"
    ? null
    : conectar("banos", `${SOCKET_URL}/banos`);

export const getSocketCatalogos = (): Socket | null =>
  typeof window === "undefined"
    ? null
    : conectar("catalogos", `${SOCKET_URL}/catalogos`);

export const getSocketComisiones = (): Socket | null =>
  typeof window === "undefined" ? null : conectar("comisiones", SOCKET_URL);

export const getSocketHonorarios = (): Socket | null =>
  typeof window === "undefined" ? null : conectar("honorarios", SOCKET_URL);

export const getSocketPerfiles = (): Socket | null =>
  typeof window === "undefined"
    ? null
    : conectar("perfiles", SOCKET_URL, (s) =>
        s.on("perfil_actualizado", (data) =>
          console.log("[socket:perfiles] perfil actualizado:", data),
        ),
      );

export const getSocketJustificaciones = (): Socket | null =>
  typeof window === "undefined"
    ? null
    : conectar("justificaciones", SOCKET_URL);

export const getSocketEquipos = (): Socket | null =>
  typeof window === "undefined" ? null : conectar("equipos", SOCKET_URL);

// ❌ ELIMINADO: getSocketChat() - El chat ahora usa useChatSocket.ts directamente

// ─── Desconexión (llámalo también en CERRAR SESIÓN) ───

export const disconnectSockets = () => {
  cache.forEach(({ socket }) => {
    socket.removeAllListeners();
    socket.disconnect();
  });
  cache.clear();
};

export const initSocket = getSocket;
export const disconnectSocket = disconnectSockets;

// ─── Debug en consola del navegador ───
if (typeof window !== "undefined") {
  (window as any).__sockets = {
    get asistencia() {
      return cache.get("asistencia")?.socket ?? null;
    },
    get banos() {
      return cache.get("banos")?.socket ?? null;
    },
    get catalogos() {
      return cache.get("catalogos")?.socket ?? null;
    },
    get comisiones() {
      return cache.get("comisiones")?.socket ?? null;
    },
    get honorarios() {
      return cache.get("honorarios")?.socket ?? null;
    },
    get horarios() {
      return cache.get("horarios")?.socket ?? null;
    },
    get feriados() {
      return cache.get("feriados")?.socket ?? null;
    },
    get estadisticas() {
      return cache.get("estadisticas")?.socket ?? null;
    },
    get perfiles() {
      return cache.get("perfiles")?.socket ?? null;
    },
    get justificaciones() {
      return cache.get("justificaciones")?.socket ?? null;
    },
    get equipos() {
      return cache.get("equipos")?.socket ?? null;
    },
    // ❌ ELIMINADO: get chat() del objeto global __sockets
  };
}
