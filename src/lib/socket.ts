import { io, Socket } from "socket.io-client";
import { SOCKET_URL } from './config';

const normalizedSocketUrl = SOCKET_URL.replace(/\/+$/, "");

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

const buildOptions = () => ({
  transports: ["websocket", "polling"],
  withCredentials: false,
  reconnection: true,
  reconnectionDelay: 1000,
  reconnectionDelayMax: 30_000,
  reconnectionAttempts: Infinity,
  auth: { token: getToken() },
  query: { token: getToken() },
});

const cache = new Map<string, { socket: Socket; token: string | null }>();
const reconectListeners = new Map<string, Set<(s: Socket) => void>>();

function conectar(
  clave: string,
  url: string,
  onCreate?: (s: Socket) => void,
  onReconnect?: (s: Socket) => void,
): Socket {
  const token = getToken();

  if (onReconnect) {
    if (!reconectListeners.has(clave)) reconectListeners.set(clave, new Set());
    reconectListeners.get(clave)!.add(onReconnect);
  }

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
  socket.io.on("reconnect", () => {
    reconectListeners.get(clave)?.forEach((cb) => cb(socket));
  });
  onCreate?.(socket);
  cache.set(clave, { socket, token });
  return socket;
}

export const offReconnect = (clave: string, cb: (s: Socket) => void) => {
  reconectListeners.get(clave)?.delete(cb);
};

export const getSocket = (onReconnect?: (s: Socket) => void): Socket | null =>
  typeof window === "undefined"
    ? null
    : conectar(
        "asistencia",
        `${normalizedSocketUrl}/asistencia`,
        undefined,
        onReconnect,
      );

export const getSocketAsistencia = (onReconnect?: (s: Socket) => void): Socket | null =>
  getSocket(onReconnect);

export const getSocketHorarios = (): Socket | null =>
  typeof window === "undefined"
    ? null
    : conectar("horarios", `${normalizedSocketUrl}/horarios`);

export const getSocketFeriados = (): Socket | null =>
  typeof window === "undefined"
    ? null
    : conectar("feriados", `${normalizedSocketUrl}/feriados`);

export const getSocketEstadisticas = (): Socket | null =>
  typeof window === "undefined"
    ? null
    : conectar("estadisticas", `${normalizedSocketUrl}/estadisticas`);

export const getSocketBanos = (): Socket | null =>
  typeof window === "undefined"
    ? null
    : conectar("banos", `${normalizedSocketUrl}/banos`);

export const getSocketVentas = (onReconnect?: (s: Socket) => void): Socket | null =>
  typeof window === "undefined"
    ? null
    : conectar("ventas", `${normalizedSocketUrl}/ventas`, undefined, onReconnect);

export const getSocketCatalogos = (): Socket | null =>
  typeof window === "undefined"
    ? null
    : conectar("catalogos", `${normalizedSocketUrl}/catalogos`);

export const getSocketComisiones = (): Socket | null =>
  typeof window === "undefined"
    ? null
    : conectar("comisiones", `${normalizedSocketUrl}/comision`);

export const getSocketHonorarios = (): Socket | null =>
  typeof window === "undefined"
    ? null
    : conectar("honorarios", `${normalizedSocketUrl}/honorarios`);

export const getSocketPerfiles = (): Socket | null =>
  typeof window === "undefined"
    ? null
    : conectar("perfiles", `${normalizedSocketUrl}/register`, (s) =>
      s.on("perfil_actualizado", (data) =>
        console.log("[socket:perfiles] perfil actualizado:", data),
      ),
    );

export const getSocketJustificaciones = (): Socket | null =>
  typeof window === "undefined"
    ? null
    : conectar("justificaciones", `${normalizedSocketUrl}/justificaciones`);

export const getSocketEquipos = (): Socket | null =>
  typeof window === "undefined"
    ? null
    : conectar("equipos", `${normalizedSocketUrl}/equipos`);

export const getSocketNoticias = (onReconnect?: (s: Socket) => void): Socket | null =>
  typeof window === "undefined"
    ? null
    : conectar("noticias", `${normalizedSocketUrl}/notificaciones`, undefined, onReconnect);

export const getSocketEmpleados = (onReconnect?: (s: Socket) => void): Socket | null =>
  typeof window === "undefined"
    ? null
    : conectar("empleados", `${normalizedSocketUrl}/empleados`, undefined, onReconnect);

export const getSocketFacturas = (onReconnect?: (s: Socket) => void): Socket | null =>
  typeof window === "undefined"
    ? null
    : conectar("facturas", `${normalizedSocketUrl}/facturas`, undefined, onReconnect);

export const getSocketDocumentos = (onReconnect?: (s: Socket) => void): Socket | null =>
  typeof window === "undefined"
    ? null
    : conectar("documentos", `${normalizedSocketUrl}/documentos`, undefined, onReconnect);

export const disconnectSockets = () => {
  cache.forEach(({ socket }) => {
    socket.removeAllListeners();
    socket.disconnect();
  });
  cache.clear();
  reconectListeners.clear();
};

export const initSocket = getSocket;
export const disconnectSocket = disconnectSockets;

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
    get empleados() {
      return cache.get("empleados")?.socket ?? null;
    },
    get facturas() {
      return cache.get("facturas")?.socket ?? null;
    },
  };
}