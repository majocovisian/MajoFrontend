"use client";
import { useCallback } from "react";
import { useRouter } from "next/navigation";
import { useSessionContext } from "../context/SessionContext";

export function useLayoutSession() {
  const router = useRouter();
  const { role, user } = useSessionContext();

  const logout = useCallback(() => {
    window.localStorage.removeItem("userRole");
    window.localStorage.removeItem("authUser");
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
