"use client";
import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "./useSession";
import { authService } from "../services/authService";
import { disconnectSockets } from "@/lib/socket";

export function useAuth() {
  const router = useRouter();
  const { setSession, clearSession, getRole } = useSession();

  // CRÍTICO: Estados para feedback visual en UI
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const login = useCallback(
    async (email: string, password: string): Promise<boolean> => {
      if (!email || !password) {
        setError("Usuario y contraseña son obligatorios");
        return false;
      }

      setIsLoading(true);
      setError(null);

      try {
        const user = await authService.login({ email, password });
        setSession(user);
        router.push("/menu_principal");
        return true;
      } catch (err: any) {
        const status = err.response?.status;
        const message =
          err.response?.data?.message || "Error al iniciar sesión";

        if (status === 401) setError("Usuario o contraseña incorrectos");
        else if (status === 400) setError(message);
        else setError("Error de conexión. Intenta nuevamente.");

        return false;
      } finally {
        setIsLoading(false); // ← Siempre se ejecuta, éxito o error
      }
    },
    [setSession, router],
  );

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } finally {
      disconnectSockets();
      clearSession();
      router.push("/login");
    }
  }, [clearSession, router]);

  const getAuthRole = useCallback(() => getRole(), [getRole]);

  // CORRECCIÓN: Exportar isLoading y error para el formulario
  return {
    login,
    logout,
    getRole: getAuthRole,
    isLoading, // ← Necesario para deshabilitar botón
    error, // ← Necesario para mostrar mensaje
  };
}
