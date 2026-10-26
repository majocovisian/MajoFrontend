import axios from "axios";
import { API_BASE_URL } from "@/lib/config";
import { endSession } from "@/lib/auth-session";

export const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token =
      localStorage.getItem("token") ||
      localStorage.getItem("accessToken") ||
      localStorage.getItem("access_token") ||
      null;
    if (token) {
      config.headers = config.headers ?? {};
      config.headers.Authorization = `Bearer ${token}`;
    }
  }

  if (typeof FormData !== "undefined" && config.data instanceof FormData) {
    delete (config.headers as any)["Content-Type"];
  }
  return config;
});

api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (
      error.response?.status === 401 &&
      typeof window !== "undefined" &&
      !window.location.pathname.startsWith("/login") &&
      !window.location.pathname.startsWith("/register")
    ) {
      endSession("expirada");
    }
    return Promise.reject(error);
  },
);