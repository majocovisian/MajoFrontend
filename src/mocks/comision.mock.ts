import { Venta, AsesorResumen } from "@/types/comision.types";

export const ventasMock: Venta[] = [
  { id: 1, empleadoId: 29481, supervisorId: 1, dniCliente: "72345678A", nombreCliente: "Marcos Paz", campana: "Salmming", operadorDonante: "Claro", operadorContrata: "Movistar", estado: "CIERRE COMPLETO", fechaVenta: "2024-05-24", montoComision: 50 },
  { id: 2, empleadoId: 30122, supervisorId: 1, dniCliente: "81223344B", nombreCliente: "Lucía Vargas", campana: "Subida", operadorDonante: "Yoi", operadorContrata: "Vodafone", estado: "FIRMADO", fechaVenta: "2024-05-23", montoComision: 40 },
  { id: 3, empleadoId: 28554, supervisorId: 1, dniCliente: "44556677C", nombreCliente: "Pedro Sola", campana: "Vodafone", operadorDonante: "Orange", operadorContrata: "Salmming", estado: "CANCELADA", fechaVenta: "2024-05-22", montoComision: 0 },
  { id: 4, empleadoId: 29481, supervisorId: 1, dniCliente: "99887766D", nombreCliente: "Ana Ruiz", campana: "Salmming", operadorDonante: "Movistar", operadorContrata: "Claro", estado: "FIRMADO", fechaVenta: "2024-05-21", montoComision: 45 },
  { id: 5, empleadoId: 30122, supervisorId: 1, dniCliente: "55443322E", nombreCliente: "José Luis", campana: "Subida", operadorDonante: "Yoi", operadorContrata: "Movistar", estado: "CIERRE COMPLETO", fechaVenta: "2024-05-20", montoComision: 55 },
];

export const asesoresResumenMock: AsesorResumen[] = [
  { id: 29481, nombre: "Jaime Morán", campana: "Salmming", estado: "Activa", fecha: "24/05/2024" },
  { id: 30122, nombre: "Elena Gómez", campana: "Subida", estado: "Activa", fecha: "23/05/2024" },
  { id: 28554, nombre: "Carlos Ruiz", campana: "Subida", estado: "Activa", fecha: "23/05/2024" },
];
