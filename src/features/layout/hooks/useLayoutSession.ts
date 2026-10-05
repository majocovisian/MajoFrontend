"use client";
import { useCallback } from "react";
import { useRouter } from "next/navigation";
import { useSessionContext } from "../context/SessionContext";
import { disconnectSockets } from "@/lib/socket";
import { disconnectChatSocket } from "@/features/chat/services/chatSocket";

export function useLayoutSession() {
  const router = useRouter();
  const { role, user } = useSessionContext();

  const logout = useCallback(() => {
    disconnectSockets();
    disconnectChatSocket();
    window.localStorage.removeItem("userRole");
    window.localStorage.removeItem("authUser");
    try {
      Object.keys(window.sessionStorage)
        .filter((key) => key.startsWith("majo:cumple-visto:"))
        .forEach((key) => window.sessionStorage.removeItem(key));
    } catch {
      void 0;
    }
    window.dispatchEvent(new Event("majo:session-change"));
    router.push("/login");
  }, [router]);

  const goToProfile = useCallback(() => {
    router.push("/perfil");
  }, [router]);

  const goToChat = useCallback(() => {
    router.push("/chat");
  }, [router]);

  return { role, user, logout, goToProfile, goToChat };
}
