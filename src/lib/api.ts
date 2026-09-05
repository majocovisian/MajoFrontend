import axios from "axios";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:3000/api",
  timeout: 10000,
  headers: { "Content-Type": "application/json" },
  withCredentials: true, // CRÍTICO: Habilita cookies HttpOnly para Auth + Socket
});

// Request Interceptor
api.interceptors.request.use((config) => {
  if (typeof FormData !== "undefined" && config.data instanceof FormData) {
    config.headers.delete("Content-Type");
  }
  return config;
});

// Response Interceptor
// Response Interceptor
api.interceptors.response.use(
  (response) => {
    // CRÍTICO: No desempaquetar respuestas OPTIONS (preflight CORS)
    if (response.config.method?.toLowerCase() === "options") {
      return response;
    }
    return response.data; // Desempaquetar solo peticiones reales (POST/GET)
  },
  (error) => {
    const status = error.response?.status;

    // ✅ SOLUCIÓN: Solo redirigir al login si es un error REAL de sesión (401 o 403)
    if (status === 401 || status === 403) {
      if (
        typeof window !== "undefined" &&
        !window.location.pathname.startsWith("/login") &&
        !window.location.pathname.startsWith("/register")
      ) {
        window.location.href = "/login";
      }
    }

    // ✅ Para errores 400, 409 (nombre duplicado), 500, etc., 
    // simplemente rechazamos la promesa. Así, tu componente AdminEquipos.tsx 
    // puede capturarlo en el `catch` y mostrar la alerta roja.
    return Promise.reject(error);
  },
);

export default api;
