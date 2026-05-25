"use client";
import { useCallback } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "./useSession";
import { empleadosPrueba } from "@/mocks/auth.mock";

export function useAuth() {
  const router = useRouter();
  const { getRole, setRole, clearSession } = useSession();

  const login = useCallback(
    (email: string, password: string): boolean => {
      if (!email || !password) return false;

      const match = empleadosPrueba.find(
        (u) => u.email === email && u.password === password
      );

      const role = match ? match.role : "employee";
      setRole(role);
      router.push("/menu_principal");
      return true;
    },
    [setRole, router]
  );

  const logout = useCallback(() => {
    clearSession();
    router.push("/login");
  }, [clearSession, router]);

  const getAuthRole = useCallback(() => getRole(), [getRole]);

  return { login, logout, getRole: getAuthRole };
}
