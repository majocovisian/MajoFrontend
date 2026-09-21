"use client";

import { io, Socket } from "socket.io-client";
import { SOCKET_URL } from "@/lib/config";

// ✅ Deliberadamente separado de src/lib/socket.ts (ese archivo dice
// explícitamente "SOLO para módulos NO-CHAT"). El chat necesita que la
// MISMA conexión sobreviva entre el layout global (useChatPresence, activo
// desde el login) y useChatSocket (activo solo mientras /chat está
// montado) - por eso vive como singleton acá, no como un io() nuevo por
// cada hook que lo usa.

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

// ── Presencia ──────────────────────────────────────────────────────────
// Vive acá, no en useChatSocket: la conexión (y por lo tanto el snapshot
// "usuarios_en_linea_inicial" que manda el backend) puede ocurrir mucho
// antes de que el usuario entre a /chat. Si estos listeners solo existieran
// dentro de useChatSocket, ese snapshot se perdería (socket.io no reenvía
// eventos pasados a un listener que se suscribe tarde) y /chat abriría
// siempre con la lista de "en línea" vacía hasta el próximo cambio.
let usuariosEnLinea = new Set<number>();
const ultimasConexiones = new Map<number, string>();
type PresenceListener = () => void;
const presenceListeners = new Set<PresenceListener>();

function notificarPresencia() {
  presenceListeners.forEach((cb) => cb());
}

/** Snapshot actual (no reactivo) - usar para sembrar estado en el mount. */
export function getUsuariosEnLinea(): Set<number> {
  return usuariosEnLinea;
}

/** Snapshot actual de últimas conexiones conocidas (no reactivo). */
export function getUltimasConexiones(): Map<number, string> {
  return ultimasConexiones;
}

/** Se llama en cada cambio de presencia. Devuelve la función para desuscribirse. */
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

/**
 * Devuelve el socket único del namespace /chat, creándolo si hace falta.
 * Se llama tanto desde useChatPresence (apenas hay sesión, en el layout)
 * como desde useChatSocket (cuando se abre /chat) - ambos comparten la
 * misma conexión, así que entrar/salir de /chat nunca desconecta ni
 * reconecta nada, y la presencia sigue viva mientras la sesión siga activa.
 */
export function getChatSocket(): Socket | null {
  if (typeof window === "undefined") return null;

  const token = getToken();
  if (!token) return null;

  // Mismo token que la conexión actual: reusar tal cual.
  if (socket && socketToken === token) return socket;

  // Token distinto (re-login como otro usuario, refresh de sesión): tirar
  // la conexión vieja antes de abrir una nueva, si no el backend seguiría
  // viendo conectado al usuario anterior.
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
    // Infinity: el socket de chat nunca deja de reintentar por sí solo -
    // no depende de que el usuario recargue la página.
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
  // Manejar reconexión con token actualizado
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

/** Llamar SOLO al cerrar sesión (ver useAuth.logout). */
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
