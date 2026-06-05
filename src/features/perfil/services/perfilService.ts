import { UserProfile } from "../types/perfil.types";
import { initialEmployeesData } from "@/mocks/empleados.mock";
import type { AuthUser } from "@/types/auth.types";

const DEFAULT_AVATAR_URL = "/images/Hu.webp";

function getRoleFromEmployeeType(type: string) {
  const normalized = type.trim().toLowerCase();
  if (normalized === "administrador") return "admin";
  if (normalized === "supervisor") return "supervisor";
  return "empleado";
}

function buildProfileFromEmployee(employee: (typeof initialEmployeesData)[number]): UserProfile {
  return {
    id: String(employee.id),
    nombres: employee.name,
    apellidos: employee.apellidos ?? "",
    nacionalidad: employee.pais === "Perú" ? "Peruana" : employee.pais ?? "No registrada",
    fechaNacimiento: employee.fechaNacimiento ?? "",
    tipoDocumento: employee.tipoDocumento ?? "DNI",
    dni: employee.dni ?? "",
    telefono: employee.telefono ?? "",
    emailPersonal: employee.emailPersonal ?? employee.email ?? "",
    direccion: employee.direccion ?? "",
    pais: employee.pais ?? "",
    ciudad: employee.ciudad ?? "",
    banco: employee.banco ?? "",
    cci: employee.cci ?? "",
    usuarioSistema: employee.usuarioRed ?? "",
    emailCorporativo: employee.email ?? "",
    ultimoAcceso: "Hoy",
    role: getRoleFromEmployeeType(employee.type),
    sede: employee.ciudad ?? "Sin sede",
    estado: employee.status === "Activo" ? "ACTIVO" : "INACTIVO",
    antiguedad: employee.fechaIngreso ?? "Sin fecha",
    departamento: employee.area,
    regimen: employee.relacionLaboral === "practicante" ? "Practicante" : "Regular",
    avatarUrl: employee.photo || DEFAULT_AVATAR_URL,
  };
}

function getCurrentEmployeeProfile(): UserProfile {
  const fallbackEmployee = initialEmployeesData[0];
  if (typeof window === "undefined") return buildProfileFromEmployee(fallbackEmployee);

  const storedUser = window.localStorage.getItem("authUser");
  const authUser = storedUser ? (JSON.parse(storedUser) as AuthUser) : null;
  const employee = initialEmployeesData.find((item) => item.id === authUser?.id);
  return buildProfileFromEmployee(employee ?? fallbackEmployee);
}

export const perfilService = {
  getProfile: (): UserProfile => {
    return getCurrentEmployeeProfile();
  },

  updateProfileImage: async (url: string): Promise<void> => {
    console.log("Imagen de perfil actualizada", url);
  },

  updateProfileData: async (data: Partial<UserProfile>): Promise<void> => {
    console.log("Datos de perfil actualizados", data);
  }
};
