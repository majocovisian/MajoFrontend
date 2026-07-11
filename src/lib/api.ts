import axios from "axios";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:3000/api",
  timeout: 10000,
  headers: { "Content-Type": "application/json" },
  withCredentials: true, // CRÍTICO: Habilita cookies HttpOnly para Auth + Socket
});

// Request Interceptor
api.interceptors.request.use(
  (config) => config, // La cookie se envía sola por withCredentials: true
  (error) => Promise.reject(error),
);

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
    if (error.response?.status === 401) {
      console.warn("Sesión expirada o inválida");
    }
    return Promise.reject(error);
  },
);

export default api;
