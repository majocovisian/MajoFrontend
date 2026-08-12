import axios from "axios";

export const api = axios.create({
  baseURL: (
    process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:3000"
  ).replace(/\/api\/?$/, ""),
  withCredentials: true,
});

// Interceptor de respuesta: desempaquetar data UNA SOLA VEZ
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    // Redirigir a login SOLO en cliente y SOLO si no estamos ya en /login
    if (
      error.response?.status === 401 &&
      typeof window !== "undefined" &&
      !window.location.pathname.startsWith("/login")
    ) {
      window.location.href = "/login";
    }
    return Promise.reject(error);
  },
);
