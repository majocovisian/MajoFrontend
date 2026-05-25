import { Factura } from "@/types/factura.types";

export const planillaFacturasMock: Factura[] = [
  { id: 1, empleado: "JUAN CARLOS RIVA", ruc: "10456789123", monto: 2500.00, estado: "Pagado", fecha: "01/05/24", fileUrl: null },
  { id: 2, empleado: "MARIA ELENA CASTRO", ruc: "10789456123", monto: 1800.00, estado: "Pendiente", fecha: "03/05/24", fileUrl: null },
  { id: 3, empleado: "RICARDO PALMA SOTO", ruc: "10234567890", monto: 3200.00, estado: "Pagado", fecha: "05/05/24", fileUrl: null },
  { id: 4, empleado: "ANA LUCIA MENDOZA", ruc: "10564738291", monto: 2100.00, estado: "Pendiente", fecha: "06/05/24", fileUrl: null },
];
