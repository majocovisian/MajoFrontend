"use client";
import { useCallback } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "./useSession";
import { authService } from "../services/authService";

export function useAuth() {
  const router = useRouter();
  const { getRole, setSession, clearSession } = useSession();

  const login = useCallback(
    (email: string, password: string): boolean => {
      if (!email || !password) return false;

      const user = authService.loginLocal({ email, password });
      if (!user) return false;

      setSession(user);
      router.push("/menu_principal");
      return true;
    },
    [setSession, router]
  );

  const logout = useCallback(() => {
    clearSession();
    router.push("/login");
  }, [clearSession, router]);

  const getAuthRole = useCallback(() => getRole(), [getRole]);

  return { login, logout, getRole: getAuthRole };
}
