// src/features/layout/hooks/useLayoutSession.ts
"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import type { LayoutRole } from "../types/layout.types";
import type { AuthUser } from "@/types/auth.types";
import {
  DEFAULT_LAYOUT_ROLE,
  DEFAULT_LAYOUT_USER,
  LAYOUT_ROLE_LABELS,
} from "../constants/layout.constants";

const ROLE_KEY = "userRole";
const USER_KEY = "authUser";

function readStoredRole(): LayoutRole {
  if (typeof window === "undefined") return DEFAULT_LAYOUT_ROLE;

  const value = window.localStorage.getItem(ROLE_KEY);
  if (
    value === "admin" ||
    value === "supervisor" ||
    value === "empleado" ||
    value === "practicante"
  ) {
    return value;
  }

  return DEFAULT_LAYOUT_ROLE;
}

function subscribeToRoleChanges(onStoreChange: () => void) {
  window.addEventListener("storage", onStoreChange);
  window.addEventListener("majo:session-change", onStoreChange);

  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener("majo:session-change", onStoreChange);
  };
}

function getServerRoleSnapshot(): LayoutRole {
  return DEFAULT_LAYOUT_ROLE;
}

export function useLayoutSession() {
  const router = useRouter();
  const role = useSyncExternalStore(
    subscribeToRoleChanges,
    readStoredRole,
    getServerRoleSnapshot,
  );

  const user = useMemo(() => {
    const storedUser =
      typeof window === "undefined"
        ? null
        : window.localStorage.getItem(USER_KEY);
    const authUser = storedUser ? (JSON.parse(storedUser) as AuthUser) : null;
    const fullName = authUser
      ? `${authUser.nombre} ${authUser.apellidos ?? ""}`.trim()
      : DEFAULT_LAYOUT_USER.name;
    const initials = fullName
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase();

    // Construir URL absoluta de la foto
    let avatarUrl = DEFAULT_LAYOUT_USER.avatarUrl;
    if (authUser?.photoUrl) {
      avatarUrl = authUser.photoUrl.startsWith("http")
        ? authUser.photoUrl
        : `http://localhost:3000${authUser.photoUrl}`;
    }

    return {
      ...DEFAULT_LAYOUT_USER,
      id: authUser?.id,
      name: fullName,
      shortName: fullName,
      initials: initials || DEFAULT_LAYOUT_USER.initials,
      role,
      roleLabel: LAYOUT_ROLE_LABELS[role],
      avatarUrl,
    };
  }, [role]);

  const logout = useCallback(() => {
    window.localStorage.removeItem(ROLE_KEY);
    window.localStorage.removeItem(USER_KEY);
    window.dispatchEvent(new Event("majo:session-change"));
    router.push("/login");
  }, [router]);

  const goToProfile = useCallback(() => {
    router.push("/perfil");
  }, [router]);

  return {
    role,
    user,
    logout,
    goToProfile,
  };
}
