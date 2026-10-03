"use client";
import { useCallback } from "react";
import type { AuthUser, UserRole } from "@/types/auth.types";
import { markTabSession } from "@/lib/auth-session";

const ROLE_KEY = "userRole";
const USER_KEY = "authUser";

export function useSession() {
  const getRole = useCallback((): UserRole | null => {
    if (typeof window === "undefined") return null;
    const value = localStorage.getItem(ROLE_KEY);
    return value === "admin" || value === "supervisor" ||
      value === "empleado" || value === "practicante"
      ? value
      : null;
  }, []);

  const getUser = useCallback((): AuthUser | null => {
    if (typeof window === "undefined") return null;
    const value = localStorage.getItem(USER_KEY);
    if (!value) return null;
    try {
      return JSON.parse(value) as AuthUser;
    } catch {
      return null;
    }
  }, []);

  const setSession = useCallback((user: AuthUser) => {
    markTabSession();
    localStorage.setItem(ROLE_KEY, user.rol);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    window.dispatchEvent(new Event("majo:session-change"));
  }, []);

  const clearSession = useCallback(() => {
    localStorage.removeItem(ROLE_KEY);
    localStorage.removeItem(USER_KEY);
    localStorage.removeItem("token");
    window.dispatchEvent(new Event("majo:session-change"));
  }, []);

  return { getRole, getUser, setSession, clearSession };
}