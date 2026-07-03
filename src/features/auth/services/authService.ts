import api from "@/lib/api";
import { initialEmployeesData } from "@/mocks/empleados.mock";
import type { UserCredentials, AuthUser, UserRole } from "@/types/auth.types";

function getRoleFromEmployeeType(type: string): UserRole {
  const normalized = type.trim().toLowerCase();
  if (normalized === "administrador") return "admin";
  if (normalized === "supervisor") return "supervisor";
  if (normalized === "practicante") return "practicante";
  return "empleado";
}

function buildAuthUser(employee: (typeof initialEmployeesData)[number]): AuthUser {
  return {
    id: employee.id,
    nombre: employee.name,
    apellidos: employee.apellidos,
    email: employee.email ?? "",
    rol: getRoleFromEmployeeType(employee.type),
    cargo: employee.role,
    usuarioRed: employee.usuarioRed,
    photoUrl: employee.photo,
    token: `mock-token-${employee.id}`,
  };
}

export const authService = {
  loginLocal: ({ email, password }: UserCredentials): AuthUser | null => {
    const normalizedEmail = email.trim().toLowerCase();
    const user = initialEmployeesData.find(
      (employee) =>
        employee.email?.toLowerCase() === normalizedEmail &&
        employee.password === password &&
        employee.status === "Activo"
    );

    return user ? buildAuthUser(user) : null;
  },

  getDefaultRole: (): UserRole => "empleado",

  login: (data: UserCredentials) =>
    api.post<AuthUser>("/auth/login", data),

  register: (data: unknown) =>
    api.post("/auth/register", data),

  logout: () =>
    api.post("/auth/logout"),

  me: () =>
    api.get<AuthUser>("/auth/me"),
};
