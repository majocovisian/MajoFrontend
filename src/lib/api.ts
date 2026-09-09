import axios from "axios";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL || "https://api.majocovisian.es/api",
  timeout: 30000,
  headers: { "Content-Type": "application/json" },
  withCredentials: true,
});

// Request Interceptor
api.interceptors.request.use((config) => {
  // 1. Adjuntar Token de Autenticación si existe
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${ token }`;
    }
  }

  // 2. Manejo de FormData
  if (typeof FormData !== "undefined" && config.data instanceof FormData) {
    config.headers.delete("Content-Type");
  }

  return config;
});

// Response Interceptor
api.interceptors.response.use(
  (response) => response.data, // Devuelve directamente el body
  (error) => {
    const status = error.response?.status;

    if (status === 401) {
      if (
        typeof window !== "undefined" &&
        !window.location.pathname.startsWith("/login") &&
        !window.location.pathname.startsWith("/register")
      ) {
        localStorage.removeItem("token"); // Limpia el token inválido
        window.location.href = "/login";
      }
    }

    return Promise.reject(error);
  }
);

export default api;