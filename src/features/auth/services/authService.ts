// src/features/auth/services/authService.ts
import api from "@/lib/api";
import type { UserCredentials, AuthUser, UserRole } from "@/types/auth.types";

// ⚠️ NOTA FUTURA: Cuando migres a email, cambia 'email' por 'email' en UserCredentials

/**
 * Decodifica un JWT sin librerías externas para extraer el payload.
 * El backend solo devuelve el token, así que extraemos id, usuario, rol de aquí.
 */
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
  /**
   * Login real: Conecta con POST /api/auth/login
   * El backend devuelve SOLO { access_token: "..." }
   */
  login: async ({ email, password }: UserCredentials): Promise<AuthUser> => {
    // ️ NOTA FUTURA: Cuando migres a email, cambia 'usuario' por 'email' aquí
    const payload = { usuario: email, password };

    try {
      // Tipado explícito: El backend solo devuelve access_token
      const data = (await api.post<{ access_token: string }>(
        "/auth/login",
        payload,
      )) as unknown as { access_token: string };

      // CRÍTICO: Decodificar el token para extraer id, usuario, rol, id_empleado
      const decoded = decodeJwt(data.access_token);

      if (!decoded) {
        throw new Error("Token inválido o malformado");
      }

      // Construcción segura del AuthUser usando datos del JWT
      return {
        id: decoded.id,
        nombre: decoded.usuario, // ⚠️ NOTA FUTURA: Cambiar a decoded.email cuando migres
        apellidos: "", // Backend no devuelve apellidos en login; hidratar después con /me
        email: decoded.usuario, // ⚠️ NOTA FUTURA: Esto será decoded.email
        rol: mapBackendRoleToUserRole(decoded.rol),
        cargo: "", // No disponible en login; obtener vía /me
        usuarioRed: decoded.usuario,
        photoUrl: "", // No disponible en login; obtener vía /me o mantener mock
        token: data.access_token, // Solo referencia interna; NO usar para auth (la cookie hace el trabajo)
      };
    } catch (error) {
      // Propagamos el error para que useAuth lo maneje (mostrar mensaje amigable)
      throw error;
    }
  },

  /**
   * Obtener perfil completo del usuario autenticado
   * Usa fetch nativo porque estamos en Server Components o necesitamos control total
   */
  me: async (): Promise<AuthUser> => {
    try {
      // Nota: En cliente, Axios envía la cookie automáticamente por withCredentials: true
      // En servidor, necesitarías pasar la cookie manualmente
      const user = (await api.get("/auth/me")) as unknown as {
        id: number;
        usuario: string;
        rol: string;
        id_empleado: number;
        nombres?: string;
        apellidos?: string;
        cargo?: string;
        photoUrl?: string;
      };

      return {
        id: user.id,
        nombre: user.nombres || user.usuario, // ️ NOTA FUTURA: user.email si migras
        apellidos: user.apellidos || "",
        email: user.usuario, // ⚠️ NOTA FUTURA: user.email
        rol: mapBackendRoleToUserRole(user.rol),
        cargo: user.cargo || "",
        usuarioRed: user.usuario,
        photoUrl: user.photoUrl || "",
        token: "", // La cookie hace el trabajo, no necesitamos token aquí
      };
    } catch (error) {
      throw error;
    }
  },

  /**
   * Logout real: Le dice al backend que borre la cookie
   */
  logout: async () => {
    try {
      await api.post("/auth/logout");
    } catch (error) {
      // Incluso si falla la petición, limpiamos sesión local
      console.error("Error en logout:", error);
    }
  },

  getDefaultRole: (): UserRole => "empleado",
};
