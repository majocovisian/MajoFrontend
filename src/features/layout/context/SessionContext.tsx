"use client";
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  useCallback,
} from "react";
import type { LayoutRole, LayoutUser } from "@/types/layout.types";
import type { AuthUser } from "@/types/auth.types";
import { authService } from "@/features/auth/services/authService";
import { withCacheBuster } from "@/lib/imageCacheBuster";
import { getAvatarUrl } from "@/lib/media";
import { getSocketPerfiles } from "@/lib/socket";
import {
  DEFAULT_LAYOUT_ROLE,
  DEFAULT_LAYOUT_USER,
  LAYOUT_ROLE_LABELS,
} from "../constants/layout.constants";

const ROLE_KEY = "userRole";
const USER_KEY = "authUser";

interface SessionContextValue {
  role: LayoutRole;
  user: LayoutUser;
  photoVersion: number;
  refreshUser: () => Promise<void>;
  applyProfileUpdate: (data: {
    nombres?: string;
    apellidos?: string;
    url_foto_perfil?: string | null;
  }) => void;
}

const SessionContext = createContext<SessionContextValue | null>(null);

function readStoredAuthUser(): AuthUser | null {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
}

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

function buildAvatarUrl(
  photoUrl: string | undefined | null,
  photoVersion: number,
): string {
  const base = getAvatarUrl(photoUrl) ?? DEFAULT_LAYOUT_USER.avatarUrl;
  const versioned = withCacheBuster(base);
  const separator = versioned.includes("?") ? "&" : "?";
  return `${versioned}${separator}pv=${photoVersion}`;
}

function buildLayoutUser(
  authUser: AuthUser | null,
  role: LayoutRole,
  photoVersion: number,
): LayoutUser {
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
  return {
    ...DEFAULT_LAYOUT_USER,
    id: authUser?.id,
    name: fullName,
    shortName: fullName,
    initials: initials || DEFAULT_LAYOUT_USER.initials,
    role,
    roleLabel: LAYOUT_ROLE_LABELS[role],
    avatarUrl: buildAvatarUrl(authUser?.photoUrl, photoVersion),
    cargo: (authUser as any)?.cargo ?? null,
  };
}

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [role, setRole] = useState<LayoutRole>(DEFAULT_LAYOUT_ROLE);
  const [photoVersion, setPhotoVersion] = useState(0);

  const refreshUser = useCallback(async () => {
    try {
      const fresh = await authService.me();
      const stored = readStoredAuthUser();
      const merged: AuthUser = {
        ...stored,
        ...fresh,
        photoUrl:
          (fresh as any).url_foto_perfil ||
          fresh.photoUrl ||
          stored?.photoUrl ||
          "",
        token: fresh.token || stored?.token || "",
      };
      window.localStorage.setItem(USER_KEY, JSON.stringify(merged));
      setAuthUser(merged);
      setPhotoVersion(Date.now());
    } catch {
      setAuthUser(readStoredAuthUser());
    }
  }, []);

  const applyProfileUpdate = useCallback(
    (data: {
      nombres?: string;
      apellidos?: string;
      url_foto_perfil?: string | null;
    }) => {
      const stored = readStoredAuthUser();
      if (!stored) return;
      const updated: AuthUser = { ...stored };
      if (data.url_foto_perfil) updated.photoUrl = data.url_foto_perfil;
      if (data.nombres) updated.nombre = data.nombres;
      if (data.apellidos) updated.apellidos = data.apellidos;
      window.localStorage.setItem(USER_KEY, JSON.stringify(updated));
      setAuthUser(updated);
      setPhotoVersion(Date.now());
    },
    [],
  );

  useEffect(() => {
    setAuthUser(readStoredAuthUser());
    setRole(readStoredRole());
    refreshUser();

    const handleLocalChange = () => {
      setAuthUser(readStoredAuthUser());
      setRole(readStoredRole());
      refreshUser();
    };

    const handleStorageChange = (e: StorageEvent) => {
      if (e.key && e.key !== USER_KEY && e.key !== ROLE_KEY) return;
      const usuarioNuevo = readStoredAuthUser();
      setAuthUser((prev) => {
        if (prev?.id && usuarioNuevo?.id && prev.id !== usuarioNuevo.id) {
          window.location.reload();
        }
        return usuarioNuevo;
      });
      setRole(readStoredRole());
      refreshUser();
    };

    window.addEventListener("storage", handleStorageChange);
    window.addEventListener("majo:session-change", handleLocalChange);
    return () => {
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener("majo:session-change", handleLocalChange);
    };
  }, [refreshUser]);

  useEffect(() => {
    const socket = getSocketPerfiles();
    if (!socket) return;

    const handlePerfilActualizado = (data: any) => {
      const payload = data?.payload;
      if (!payload) return;

      const timestamp = Date.now();
      setPhotoVersion(timestamp);

      if (typeof window !== "undefined") {
        window.dispatchEvent(
          new CustomEvent("majo:foto-actualizada", { detail: payload })
        );
      }

      const stored = readStoredAuthUser();
      const currentId = (stored as any)?.id_empleado ?? stored?.id;
      if (stored && payload.id && String(currentId) === String(payload.id)) {
        applyProfileUpdate({
          url_foto_perfil: payload.url_foto_perfil,
          nombres: payload.nombres,
          apellidos: payload.apellidos,
        });
      }
    };

    socket.on("perfil_actualizado", handlePerfilActualizado);
    return () => {
      socket.off("perfil_actualizado", handlePerfilActualizado);
    };
  }, [applyProfileUpdate]);

  const user = useMemo(
    () => buildLayoutUser(authUser, role, photoVersion),
    [authUser, role, photoVersion],
  );

  const value = useMemo(
    () => ({ role, user, photoVersion, refreshUser, applyProfileUpdate }),
    [role, user, photoVersion, refreshUser, applyProfileUpdate],
  );

  return (
    <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
  );
}

export function useSessionContext() {
  const ctx = useContext(SessionContext);
  if (!ctx)
    throw new Error("useSessionContext debe usarse dentro de SessionProvider");
  return ctx;
}