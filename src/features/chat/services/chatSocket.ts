"use client";

import { io, Socket } from "socket.io-client";
import { SOCKET_URL } from "@/lib/config";

const normalizedSocketUrl = SOCKET_URL.replace(/\/+$/, "");

function getToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return (
      localStorage.getItem("token") ||
      localStorage.getItem("accessToken") ||
      JSON.parse(localStorage.getItem("authUser") || "null")?.token ||
      null
    );
  } catch {
    return null;
  }
}

let socket: Socket | null = null;
let socketToken: string | null = null;

let usuariosEnLinea = new Set<number>();
const ultimasConexiones = new Map<number, string>();
type PresenceListener = () => void;
const presenceListeners = new Set<PresenceListener>();

function notificarPresencia() {
  presenceListeners.forEach((cb) => cb());
}

export function getUsuariosEnLinea(): Set<number> {
  return usuariosEnLinea;
}
export function getUltimasConexiones(): Map<number, string> {
  return ultimasConexiones;
}

export function subscribePresencia(cb: PresenceListener): () => void {
  presenceListeners.add(cb);
  return () => presenceListeners.delete(cb);
}

function registrarListenersDePresencia(s: Socket) {
  s.on("usuarios_en_linea_inicial", (data: { ids: number[] }) => {
    usuariosEnLinea = new Set(data.ids);
    notificarPresencia();
  });
  s.on("usuario_conectado", (data: { idEmpleado: number }) => {
    if (usuariosEnLinea.has(data.idEmpleado)) return;
    usuariosEnLinea = new Set(usuariosEnLinea);
    usuariosEnLinea.add(data.idEmpleado);
    notificarPresencia();
  });
  s.on(
    "usuario_desconectado",
    (data: { idEmpleado: number; ultimaConexion: string }) => {
      ultimasConexiones.set(data.idEmpleado, data.ultimaConexion);
      if (!usuariosEnLinea.has(data.idEmpleado)) {
        notificarPresencia();
        return;
      }
      usuariosEnLinea = new Set(usuariosEnLinea);
      usuariosEnLinea.delete(data.idEmpleado);
      notificarPresencia();
    },
  );
}

export function getChatSocket(): Socket | null {
  if (typeof window === "undefined") return null;

  const token = getToken();
  if (!token) return null;

  if (socket && socketToken === token) return socket;

  if (socket) {
    socket.removeAllListeners();
    socket.disconnect();
    socket = null;
  }
  usuariosEnLinea = new Set();
  ultimasConexiones.clear();

  socket = io(`${normalizedSocketUrl}/chat`, {
    transports: ["websocket", "polling"],
    path: "/socket.io",
    withCredentials: false,
    reconnection: true,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 30_000,
    reconnectionAttempts: Infinity,
    auth: { token },
    query: { token },
  });
  socketToken = token;

  socket.on("connect_error", (err) => {
    console.error("[chatSocket] error de conexión:", err.message);
  });
  socket.on("connect", () => {
    console.log(`[chatSocket] conectado al namespace /chat en ${normalizedSocketUrl}`);
  });
  socket.on("reconnect_attempt", () => {
    const newToken = getToken();
    if (newToken && socket) {
      socket.auth = { token: newToken };
      socket.io.opts.query = { token: newToken };
    } else {
      console.warn("[chatSocket] No hay token para reconectar");
    }
  });

  registrarListenersDePresencia(socket);

  return socket;
}

export function disconnectChatSocket() {
  if (socket) {
    socket.removeAllListeners();
    socket.disconnect();
  }
  socket = null;
  socketToken = null;
  usuariosEnLinea = new Set();
  ultimasConexiones.clear();
  notificarPresencia();
}
