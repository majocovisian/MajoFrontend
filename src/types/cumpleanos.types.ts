export interface CumpleaneroHoy {
  id: string;
  nombre: string;
  apellidos: string;
  nombreCompleto: string;
  edad: number;
  photo: string | null;
}

export interface EmployeeBirthday {
  id: string | number;
  name: string;
  area: string;
  photo?: string | null;
  birthdayStr: string;
  birthMonth: number;
  birthDay: number;
  diffDays: number;
}
