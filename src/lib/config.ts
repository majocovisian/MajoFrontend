const isDev = process.env.NODE_ENV === 'development';

export const BACKEND_URL =
  process.env.NEXT_PUBLIC_BACKEND_URL ||
  (isDev ? 'http://localhost:3000' : 'https://api.majocovisian.es');
export const API_BASE_URL = `${BACKEND_URL}/api`;

export const SOCKET_URL = BACKEND_URL;

export const NEXT_PUBLIC_API_BASE_URL = API_BASE_URL;
export const NEXT_PUBLIC_SOCKET_URL = SOCKET_URL;

export { isDev };