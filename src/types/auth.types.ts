export type UserRole = "admin" | "supervisor" | "empleado" | "practicante";

export interface UserCredentials {
  email: string;
  password: string;
}

export interface AuthUser {
  id: number;
  nombre: string;
  apellidos?: string;
  email: string;
  rol: UserRole;
  cargo?: string;
  usuarioRed?: string;
  photoUrl?: string;
  token?: string;
}

export interface LoginResponse {
  user: AuthUser;
  token: string;
}
