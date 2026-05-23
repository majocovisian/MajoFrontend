"use client";
import { useCallback } from "react";

const ROLE_KEY = "userRole";

export function useSession() {
  const getRole = useCallback((): string | null => {
    if (typeof window === "undefined") return null;
    return localStorage.getItem(ROLE_KEY);
  }, []);

  const setRole = useCallback((role: string) => {
    localStorage.setItem(ROLE_KEY, role);
  }, []);

  const clearSession = useCallback(() => {
    localStorage.removeItem(ROLE_KEY);
  }, []);

  return { getRole, setRole, clearSession };
}
