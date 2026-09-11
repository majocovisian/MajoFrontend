// Detectar entorno — usar SOLO process.env.NODE_ENV, que funciona
// tanto en Server Components (sin window) como en Client Components.
const isDev = process.env.NODE_ENV === 'development';

// URL base del backend (sin /api al final).
// En desarrollo siempre localhost, en producción el dominio del VPS.
export const BACKEND_URL =
  process.env.NEXT_PUBLIC_BACKEND_URL ||
  (isDev ? 'http://localhost:3000' : 'https://api.majocovisian.es');

// API REST completa
export const API_BASE_URL = `${BACKEND_URL}/api`;

// Socket.IO URL (misma que BACKEND_URL)
export const SOCKET_URL = BACKEND_URL;

// Alias para compatibilidad con código existente
export const NEXT_PUBLIC_API_BASE_URL = API_BASE_URL;
export const NEXT_PUBLIC_SOCKET_URL = SOCKET_URL;

// Exportar flag de entorno
export { isDev };