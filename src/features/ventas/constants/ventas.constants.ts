import { Palette, User, Users2, type LucideIcon } from "lucide-react";

export type VentasTabId = "general" | "asignaciones" | "estados";

export type VentasTab = {
  id: VentasTabId;
  label: string;
  icon: LucideIcon;
  count?: number;
  countTone?: "brand" | "warning";
};

export const VENTAS_ADMIN_TABS: VentasTab[] = [
  { id: "general", label: "Listado general", icon: Users2 },
  { id: "asignaciones", label: "Asignaciones", icon: User },
  { id: "estados", label: "Estados", icon: Palette },
];

export type VentasOption = { value: string; label: string };

export type VentasFiltrosState = {
  tipoFecha: string;
  fechaInicio: string;
  fechaFin: string;
  supervisor: string;
  agente: string;
  estado: string;
};

export const VENTAS_TIPOS_FECHA: VentasOption[] = [{ value: "creacion", label: "Fecha de creación" }];

export const CLAVE_CANCELADO = "cancelado";

export const VENTAS_REGISTROS_POR_PAGINA = [10, 20, 50, 100];

export const VENTAS_FILTROS_INICIALES: VentasFiltrosState = {
  tipoFecha: "creacion",
  fechaInicio: "",
  fechaFin: "",
  supervisor: "todos",
  agente: "todos",
  estado: "todos",
};
