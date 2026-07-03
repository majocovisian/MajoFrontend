"use client";

import { useSyncExternalStore } from "react";
import type { UserRole } from "@/types/auth.types";

const ROLE_KEY = "userRole";

function readRole(): UserRole | null {
  const value = window.localStorage.getItem(ROLE_KEY);

  if (value === "admin" || value === "supervisor" || value === "empleado" || value === "practicante") {
    return value;
  }

  return null;
}

function subscribe(onStoreChange: () => void) {
  window.addEventListener("storage", onStoreChange);
  window.addEventListener("majo:session-change", onStoreChange);

  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener("majo:session-change", onStoreChange);
  };
}

function getServerSnapshot() {
  return null;
}

export function useClientRole() {
  return useSyncExternalStore(subscribe, readRole, getServerSnapshot);
}

