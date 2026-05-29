export interface UserProfile {
  id: string;
  nombres: string;
  apellidos: string;
  nacionalidad: string;
  fechaNacimiento: string;
  tipoDocumento: string;
  dni: string;
  telefono: string;
  emailPersonal: string;
  direccion: string;
  pais: string;
  ciudad: string;
  banco: string;
  cci: string;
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
