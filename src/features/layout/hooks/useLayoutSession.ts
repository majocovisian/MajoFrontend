"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import type { LayoutRole } from "../types/layout.types";
import {
  DEFAULT_LAYOUT_ROLE,
  DEFAULT_LAYOUT_USER,
  LAYOUT_ROLE_LABELS,
} from "../constants/layout.constants";

const ROLE_KEY = "userRole";

function readStoredRole(): LayoutRole {
  if (typeof window === "undefined") return DEFAULT_LAYOUT_ROLE;

  const value = window.localStorage.getItem(ROLE_KEY);
  if (value === "admin" || value === "supervisor" || value === "employee") {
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
    getServerRoleSnapshot
  );

  const user = useMemo(
    () => ({
      ...DEFAULT_LAYOUT_USER,
      role,
      roleLabel: LAYOUT_ROLE_LABELS[role],
    }),
    [role]
  );

  const logout = useCallback(() => {
    window.localStorage.removeItem(ROLE_KEY);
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
