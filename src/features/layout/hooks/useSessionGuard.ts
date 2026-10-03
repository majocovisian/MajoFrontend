"use client";
import { useEffect } from "react";
import { startSessionGuard } from "@/lib/auth-session";

export function useSessionGuard() {
  useEffect(() => startSessionGuard(), []);
}
