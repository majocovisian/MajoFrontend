import api from "@/lib/api";
import type { UserCredentials, AuthUser, UserRole } from "@/types/auth.types";

// ✅✅ Normaliza la respuesta: funciona con response completa O ya desempaquetada
const bodyDe = (raw: any): any => {
  const body = raw?.data ?? raw;
  if (body?.user && typeof body.user === "object") return body.user;
  if (body?.data && typeof body.data === "object") return body.data;
  if (body?.usuario && typeof body.usuario === "object") return body.usuario;
  return body;
};

function decodeJwt(token: string | null | undefined): any {
  if (!token) return null;
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(
      decodeURIComponent(
        atob(base64)
          .split("")
          .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
          .join(""),
      ),
    );
  } catch {
    return null;
  }
}

function mapBackendRoleToUserRole(rol: string): UserRole {
  const n = (rol || "").trim().toLowerCase();
  if (n.includes("admin")) return "admin";
  if (n.includes("supervisor")) return "supervisor";
  if (n.includes("practicante")) return "practicante";
  return "empleado";
}

function saveToken(token: string | null): void {
  if (typeof window === "undefined") return;

  // 1. Detectar automáticamente si estamos en localhost o en producción
  const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
  
  // 2. Si es localhost, no ponemos dominio. Si es producción, usamos .majocovisian.es
  const domainConfig = isLocalhost ? '' : '; domain=.majocovisian.es';

  if (token) {
    localStorage.setItem("token", token);
    document.cookie = `token=${token}; path=/${domainConfig}; max-age=86400; SameSite=Lax`;
  } else {
    localStorage.removeItem("token");
    localStorage.removeItem("userRole");
    localStorage.removeItem("authUser");
    document.cookie = `token=; path=/${domainConfig}; max-age=0`;
  }
}

export const authService = {
  login: async ({ email, password }: UserCredentials): Promise<AuthUser> => {
    try {
      const raw: any = await api.post("/auth/login", { usuario: email, password });
      const body = raw?.data ?? raw; // ✅ tolera ambos formatos

      const token: string | null =
        body?.access_token ?? body?.token ?? body?.accessToken ?? null;
      if (token) saveToken(token);

      const decoded = token ? decodeJwt(token) : null;
      if (decoded) {
        return {
          id: decoded.id_empleado ?? decoded.id,
          nombre: decoded.nombres ?? decoded.usuario ?? email,
          apellidos: decoded.apellidos ?? "",
          email: decoded.usuario ?? decoded.email ?? email,
          rol: mapBackendRoleToUserRole(decoded.rol ?? decoded.role),
          cargo: decoded.cargo ?? "",
          usuarioRed: decoded.usuario ?? "",
          photoUrl: decoded.photoUrl ?? decoded.url_foto_perfil ?? "",
          token: token ?? "",
        };
      }

      return await authService.me();
    } catch (error: any) {
      const msg =
        error?.response?.data?.message || error?.message || "Error al iniciar sesión";
      console.error("[authService.login]", msg);
      throw new Error(msg);
    }
  },

  me: async (): Promise<AuthUser> => {
    const raw: any = await api.get("/auth/me");
    const user = bodyDe(raw); // ✅✅ aquí estaba el bug

    const userId =
      user?.id_empleado ?? user?.id ?? user?.empleadoId ?? user?.empleado_id ?? null;

    if (!userId) {
      console.error("[authService.me] Estructura recibida:", raw);
      throw new Error("Respuesta de /auth/me sin ID de usuario");
    }

    return {
      id: userId,
      nombre: user?.nombres ?? user?.usuario ?? user?.name ?? "Usuario",
      apellidos: user?.apellidos ?? "",
      email: user?.correo_empresarial ?? user?.usuario ?? user?.email ?? "",
      rol: mapBackendRoleToUserRole(user?.rol ?? user?.role ?? ""),
      cargo: user?.cargo ?? "",
      usuarioRed: user?.usuario ?? "",
      photoUrl:
        user?.photoUrl ?? user?.url_foto_perfil ?? user?.foto_perfil ?? user?.photo ?? "",
      token: "",
    };
  },

  logout: async () => {
    try {
      await api.post("/auth/logout");
    } catch {
      /* ignoramos */
    } finally {
      saveToken(null);
      if (
        typeof window !== "undefined" &&
        !window.location.pathname.startsWith("/login")
      ) {
        window.location.href = "/login";
      }
    }
  },

  getDefaultRole: (): UserRole => "empleado",
};
