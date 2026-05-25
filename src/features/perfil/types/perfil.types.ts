export interface UserProfile {
  id: string;
  nombres: string;
  apellidos: string;
  nacionalidad: string;
  fechaNacimiento: string;
  telefono: string;
  emailPersonal: string;
  usuarioSistema: string;
  emailCorporativo: string;
  ultimoAcceso: string;
  role: string;
  sede: string;
  estado: "ACTIVO" | "INACTIVO";
  antiguedad: string;
  departamento: string;
  regimen: string;
  avatarUrl: string;
}
