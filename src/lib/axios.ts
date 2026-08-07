import axios from "axios";

// Instancia de axios configurada para comunicarse con el backend NestJS.
// withCredentials es obligatorio porque la auth usa cookies HttpOnly,
// no headers Bearer. Sin esto, el navegador no envía la cookie.
export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000",
  withCredentials: true,
});

// Interceptor de respuesta que desempaqueta response.data automáticamente.
// Así en los componentes recibimos directo el payload sin tener que hacer .data
// en cada llamada. Si hay error 401, redirige al login.
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response?.status === 401 && typeof window !== "undefined") {
      // Si la cookie expiró o no existe, mandamos al login
      window.location.href = "/login";
    }
    return Promise.reject(error);
  },
);
