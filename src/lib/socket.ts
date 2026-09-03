import { io, Socket } from "socket.io-client";

const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL || "http://localhost:3000";

let socketHorarios: Socket | null = null;
let socketFeriados: Socket | null = null;
let socketEstadisticas: Socket | null = null;
let socketAsistencia: Socket | null = null;
let socketBanos: Socket | null = null;
let socketCatalogos: Socket | null = null;
let socketComisiones: Socket | null = null;
let socketHonorarios: Socket | null = null;
let socketPerfiles: Socket | null = null;
let socketJustificaciones: Socket | null = null;
let socketEquipos: Socket | null = null;
let socketChat: Socket | null = null;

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

const options = {
  transports: ["websocket", "polling"],
  withCredentials: false,
  reconnection: true,
  reconnectionDelay: 1000,
  reconnectionAttempts: 5,
  auth: { token: getToken() },
  query: { token: getToken() },
};

export const getSocket = (): Socket | null => {
  if (typeof window === "undefined") return null;
  if (!socketAsistencia) {
    socketAsistencia = io(`${SOCKET_URL}/asistencia`, options);
  }
  return socketAsistencia;
};

export const getSocketHorarios = (): Socket | null => {
  if (typeof window === "undefined") return null;
  if (!socketHorarios) {
    socketHorarios = io(`${SOCKET_URL}/horarios`, options);
  }
  return socketHorarios;
};

export const getSocketFeriados = (): Socket | null => {
  if (typeof window === "undefined") return null;
  if (!socketFeriados) {
    socketFeriados = io(`${SOCKET_URL}/feriados`, options);
  }
  return socketFeriados;
};

export const getSocketEstadisticas = (): Socket | null => {
  if (typeof window === "undefined") return null;
  if (!socketEstadisticas) {
    socketEstadisticas = io(`${SOCKET_URL}/estadisticas`, options);
  }
  return socketEstadisticas;
};

export const getSocketAsistencia = (): Socket | null => {
  if (typeof window === "undefined") return null;
  if (!socketAsistencia) {
    socketAsistencia = io(`${SOCKET_URL}/asistencia`, options);
  }
  return socketAsistencia;
};

export const getSocketBanos = (): Socket | null => {
  if (typeof window === "undefined") return null;
  if (!socketBanos) {
    socketBanos = io(`${SOCKET_URL}/banos`, options);
    socketBanos.on("connect_error", (err) => {
      console.error("[socket:banos] error de conexión:", err.message);
    });
  }
  return socketBanos;
};

export const getSocketCatalogos = (): Socket | null => {
  if (typeof window === "undefined") return null;
  if (!socketCatalogos) {
    socketCatalogos = io(`${SOCKET_URL}/catalogos`, options);
    socketCatalogos.on("connect_error", (err) => {
      console.error("[socket:catalogos] error de conexión:", err.message);
    });
  }
  return socketCatalogos;
};

export const getSocketComisiones = (): Socket | null => {
  if (typeof window === "undefined") return null;
  if (!socketComisiones) {
    socketComisiones = io(SOCKET_URL, options);
    socketComisiones.on("connect_error", (err) => {
      console.error("[socket:comisiones] error de conexión:", err.message);
    });
  }
  return socketComisiones;
};

export const getSocketHonorarios = (): Socket | null => {
  if (typeof window === "undefined") return null;
  if (!socketHonorarios) {
    socketHonorarios = io(SOCKET_URL, options);
    socketHonorarios.on("connect_error", (err) => {
      console.error("[socket:honorarios] error de conexión:", err.message);
    });
  }
  return socketHonorarios;
};

export const getSocketPerfiles = (): Socket | null => {
  if (typeof window === "undefined") return null;
  if (!socketPerfiles) {
    socketPerfiles = io(SOCKET_URL, options);
    socketPerfiles.on("connect_error", (err) => {
      console.error("[socket:perfiles] error de conexión:", err.message);
    });
    socketPerfiles.on("perfil_actualizado", (data) => {
      console.log("[socket:perfiles] perfil actualizado:", data);
    });
  }
  return socketPerfiles;
};

export const getSocketJustificaciones = (): Socket | null => {
  if (typeof window === "undefined") return null;
  if (!socketJustificaciones) {
    socketJustificaciones = io(SOCKET_URL, options);
    socketJustificaciones.on("connect_error", (err) => {
      console.error("[socket:justificaciones] error de conexión:", err.message);
    });
  }
  return socketJustificaciones;
};

export const getSocketEquipos = (): Socket | null => {
  if (typeof window === "undefined") return null;
  if (!socketEquipos) {
    socketEquipos = io(SOCKET_URL, options);
    socketEquipos.on("connect_error", (err) => {
      console.error("[socket:equipos] error de conexión:", err.message);
    });
  }
  return socketEquipos;
};

export const getSocketChat = (): Socket | null => {
  if (typeof window === "undefined") return null;
  if (!socketChat) {
    socketChat = io(SOCKET_URL, options);
    socketChat.on("connect_error", (err) => {
      console.error("[socket:chat] error:", err.message);
    });
  }
  return socketChat;
};

export const disconnectSockets = () => {
  socketHorarios?.disconnect();
  socketHorarios = null;
  socketFeriados?.disconnect();
  socketFeriados = null;
  socketEstadisticas?.disconnect();
  socketEstadisticas = null;
  socketAsistencia?.disconnect();
  socketAsistencia = null;
  socketBanos?.disconnect();
  socketBanos = null;
  socketCatalogos?.disconnect();
  socketCatalogos = null;
  socketComisiones?.disconnect();
  socketComisiones = null;
  socketHonorarios?.disconnect();
  socketHonorarios = null;
  socketPerfiles?.disconnect();
  socketPerfiles = null;
  socketJustificaciones?.disconnect();
  socketJustificaciones = null;
  socketEquipos?.disconnect();
  socketEquipos = null;
  socketChat?.disconnect();
  socketChat = null;
};

export const initSocket = getSocket;
export const disconnectSocket = disconnectSockets;

if (typeof window !== "undefined") {
  (window as any).__sockets = {
    get asistencia() {
      return socketAsistencia;
    },
    get banos() {
      return socketBanos;
    },
    get catalogos() {
      return socketCatalogos;
    },
    get comisiones() {
      return socketComisiones;
    },
    get honorarios() {
      return socketHonorarios;
    },
    get horarios() {
      return socketHorarios;
    },
    get feriados() {
      return socketFeriados;
    },
    get estadisticas() {
      return socketEstadisticas;
    },
    get perfiles() {
      return socketPerfiles;
    },
    get justificaciones() {
      return socketJustificaciones;
    },
    get equipos() {
      return socketEquipos;
    },
    get chat() {
      return socketChat;
    },
  };
}