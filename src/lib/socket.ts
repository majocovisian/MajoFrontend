import { io, Socket } from "socket.io-client";

// URL del servidor Socket.IO, mismo puerto que el backend NestJS.
const SOCKET_URL =
  process.env.NEXT_PUBLIC_SOCKET_URL || "http://localhost:3000";

let socket: Socket | null = null;

// Inicializa la conexión Socket.IO solo una vez (singleton).
export const initSocket = (): Socket => {
  if (!socket) {
    socket = io(SOCKET_URL, {
      autoConnect: false,
      // Solo websocket, sin polling, para que las cookies funcionen bien
      transports: ["websocket"],
      withCredentials: true,
    });
  }
  return socket;
};

// Obtiene la instancia actual del socket sin crear una nueva.
export const getSocket = (): Socket | null => {
  return socket;
};

// Cierra la conexión y limpia la referencia.
export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};
