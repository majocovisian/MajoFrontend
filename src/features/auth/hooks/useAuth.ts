"use client";
import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "./useSession";
import { authService } from "../services/authService";
import { disconnectSockets } from "@/lib/socket";
import { disconnectChatSocket } from "@/features/chat/services/chatSocket";

export function useAuth() {
  const router = useRouter();
  const { setSession, clearSession } = useSession();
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
        router.push("/inicio");
        return true;
      } catch (err: any) {
        const status = err.response?.status;
        const message =
          err.response?.data?.message || err.message || "Error al iniciar sesión";

        setError(status === 401 ? "Usuario o contraseña incorrectos" : message);
        return false;
      } finally {
        setIsLoading(false);
      }
    },
    [setSession, router],
  );

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } catch (error) {
      console.warn("[logout] Error:", error);
    } finally {
      disconnectSockets();
      disconnectChatSocket();
      clearSession();
      router.push("/login");
    }
  }, [clearSession, router]);

  return {
    login,
    logout,
    isLoading,
    error,
  };
}