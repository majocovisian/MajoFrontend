export type UserRole = "admin" | "supervisor" | "employee";

export interface UserCredentials {
  email: string;
  password: string;
}

export interface AuthUser {
  id: number;
  nombre: string;
  email: string;
  rol: UserRole;
  photoUrl?: string;
  token?: string;
}

export interface LoginResponse {
  user: AuthUser;
  token: string;
}
