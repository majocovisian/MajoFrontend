import api from "@/lib/api";
import type { UserCredentials, AuthUser } from "@/types/auth.types";

export const authService = {
  login: (data: UserCredentials) =>
    api.post<AuthUser>("/auth/login", data),

  register: (data: unknown) =>
    api.post("/auth/register", data),

  logout: () =>
    api.post("/auth/logout"),

  me: () =>
    api.get<AuthUser>("/auth/me"),
};
