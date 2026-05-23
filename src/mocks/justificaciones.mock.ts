import { Justificacion } from "@/types/justificacion.types";

export const mockJustificaciones: any[] = [
  {
    id: 1,
    empleado: "José Carlos Mariátegui",
    codigo: "1 - Codigo",
    estado: "Pendiente",
    tipo: "Cita medica",
    casos: 1,
    fechas: "2025-04-01 - 2025-12-31 subido",
    casoDetalle: "Tuvo una cita medica el día laboral.",
    documento: "Certificado_Medico.pdf",
    dept: "Depto. Operaciones"
  },
  {
    id: 2,
    empleado: "José Carlos Mariátegui",
    codigo: "2 - Codigo",
    estado: "Pendiente",
    tipo: "Cita medica",
    casos: 1,
    fechas: "2025-04-01 - 2025-12-31 subido",
    casoDetalle: "Tuvo una cita medica el día laboral.",
    documento: "Certificado_Medico_v2.pdf",
    dept: "Depto. Operaciones"
  },
  {
    id: 3,
    empleado: "Maria Angela Quispe Perez",
    codigo: "3 - Codigo",
    estado: "Aprobado",
    tipo: "Cita medica",
    casos: 1,
    fechas: "2025-04-01 - 2025-12-31 subido",
    casoDetalle: "Viaje imprevisto por temas de salud familiar",
    documento: "Vuelos.pdf",
    dept: "Depto. Ventas"
  },
  {
    id: 4,
    empleado: "José Carlos Mariátegui",
    codigo: "4 - Codigo",
    estado: "Aprobado",
    tipo: "Cita medica",
    casos: 1,
    fechas: "2025-04-01 - 2025-12-31 subido",
    casoDetalle: "Tuvo una cita medica el día laboral.",
    documento: "Doc_Adicional.pdf",
    dept: "Depto. Operaciones"
  },
  {
    id: 5,
    empleado: "I.E. José Carlos Mariátegui",
    codigo: "5 - Codigo",
    estado: "Desaprobado",
    tipo: "Cita medica",
    casos: 1,
    fechas: "2025-04-01 - 2025-12-31 subido",
    casoDetalle: "Viaje imprevisto",
    documento: "Ninguno.pdf",
    dept: "Depto. Administración"
  }
];
