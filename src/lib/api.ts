import axios from "axios";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api",
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request Interceptor
api.interceptors.request.use(
  (config) => {
    // Si necesitas Auth token desde localStorage/cookies se añade aquí.
    // const token = localStorage.getItem("accessToken");
    // if (token && config.headers) {
    //   config.headers.Authorization = `Bearer \${token}`;
    // }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response Interceptor
api.interceptors.response.use(
  (response) => {
    return response.data; // Desempaquetamos data para comodidad de ser necesario
  },
  (error) => {
    // Manejo global de errores (ej. 401 Unauthorized para logout)
    return Promise.reject(error);
  }
);

export default api;
