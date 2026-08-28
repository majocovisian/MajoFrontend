import api from "@/lib/api";
import type { UserCredentials, AuthUser, UserRole } from "@/types/auth.types";

function decodeJwt(token: string): any {
  try {
    const base64Url = token.split(".")[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join(""),
    );
    return JSON.parse(jsonPayload);
  } catch (error) {
    console.error("Error decodificando JWT:", error);
    return null;
  }
}

function mapBackendRoleToUserRole(rol: string): UserRole {
  const normalized = rol.trim().toLowerCase();
  if (normalized === "admin") return "admin";
  if (normalized === "supervisor") return "supervisor";
  if (normalized === "practicante") return "practicante";
  return "empleado";
}

export const authService = {
  login: async ({ email, password }: UserCredentials): Promise<AuthUser> => {
    const payload = { usuario: email, password };

    try {
      const data = (await api.post<{ access_token: string }>(
        "/auth/login",
        payload,
      )) as unknown as { access_token: string };

      const decoded = decodeJwt(data.access_token);

      if (!decoded) {
        throw new Error("Token inválido o malformado");
      }

      return {
        id: decoded.id_empleado || decoded.id,
        nombre: decoded.usuario,
        apellidos: "",
        email: decoded.usuario,
        rol: mapBackendRoleToUserRole(decoded.rol),
        cargo: "",
        usuarioRed: decoded.usuario,
        photoUrl: "",
        token: data.access_token,
      };
    } catch (error) {
      throw error;
    }
  },

  me: async (): Promise<AuthUser> => {
    try {
      const user = (await api.get("/auth/me")) as unknown as {
        id: number;
        usuario: string;
        rol: string;
        id_empleado: number;
        nombres?: string;
        apellidos?: string;
        cargo?: string;
        photoUrl?: string;
        url_foto_perfil?: string;
        foto_perfil?: string;
      };

      const resolvedPhoto =
        user.photoUrl || user.url_foto_perfil || user.foto_perfil || "";

      if (!resolvedPhoto) {
        console.warn(
          "[authService.me] El backend no devolvió ningún campo de foto reconocido. Revisa la respuesta real de /auth/me.",
          user,
        );
      }

      return {
        id: user.id_empleado || user.id,
        nombre: user.nombres || user.usuario,
        apellidos: user.apellidos || "",
        email: user.usuario,
        rol: mapBackendRoleToUserRole(user.rol),
        cargo: user.cargo || "",
        usuarioRed: user.usuario,
        photoUrl: resolvedPhoto,
        token: "",
      };
    } catch (error) {
      throw error;
    }
  },

  logout: async () => {
    try {
      await api.post("/auth/logout");
    } catch (error) {
      console.error("Error en logout:", error);
    }
  },

  getDefaultRole: (): UserRole => "empleado",
};
