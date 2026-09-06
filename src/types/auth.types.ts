// src/types/auth.types.ts

export type UserRole = "admin" | "supervisor" | "empleado" | "practicante";

export interface UserCredentials {
  //⚠️ NOTA FUTURA: Cuando migres a email, cambia 'email' por 'email' y ajusta validaciones
  // Por ahora mantenemos 'email' como nombre de campo en el form, pero se envía como 'usuario' al backend
  email: string;
  password: string;
}

export interface AuthUser {
  id: number;
  nombre: string; // Backend devuelve 'usuario'; se mapea aquí
  apellidos?: string; // Backend NO lo devuelve en login; hidratar vía /me o dejar vacío
  email: string; // Backend devuelve 'usuario'; se usa como identificador visual temporalmente
  rol: UserRole;
  cargo?: string; // Backend NO lo devuelve en login; obtener vía /me
  usuarioRed?: string; // Backend devuelve 'usuario'; coincide con mocks actuales
  photoUrl?: string; // Backend NO lo devuelve en login; obtener vía /me o placeholder
  token?: string; // Solo referencia interna; NO usar para auth (la cookie hace el trabajo)
  permiso_chat_admin?: boolean;
}

// ✅ NUEVO: Tipo para la respuesta CRUDA del backend (útil en authService para mapeo seguro)
// Esto evita errores de "Property 'user' does not exist on type 'unknown'"
export interface BackendLoginResponse {
  access_token: string;
  user: {
    id: number;
    usuario: string;
    rol: string;
    id_empleado: number;
  };
}

// Mantenemos LoginResponse para compatibilidad con mocks antiguos, pero marcado como obsoleto
/** @deprecated Usar BackendLoginResponse para llamadas reales */
export interface LoginResponse {
  user: AuthUser;
  token: string;
}
