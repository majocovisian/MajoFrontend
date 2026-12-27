import { Ban, UsersRound, type LucideIcon } from "lucide-react";

export type VentasTabId = "general" | "asignaciones";

export type VentasTab = {
  id: VentasTabId;
  label: string;
  icon: LucideIcon;
  count?: number;
  countTone?: "brand" | "warning";
};

export const VENTAS_ADMIN_TABS: VentasTab[] = [
  { id: "asignaciones", label: "Asignaciones", icon: UsersRound },
  { id: "general", label: "Ventas Canceladas", icon: Ban },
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

export const hoyVentas = () => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Lima" }).format(new Date());

export function haceUnMes(hoy = hoyVentas()) {
  const [anio, mes, dia] = hoy.split("-").map(Number);
  const ultimoDia = new Date(Date.UTC(anio, mes - 1, 0)).getUTCDate();
  return new Date(Date.UTC(anio, mes - 2, Math.min(dia, ultimoDia))).toISOString().slice(0, 10);
}

export const filtrosIniciales = (): VentasFiltrosState => ({
  tipoFecha: "creacion",
  fechaInicio: haceUnMes(),
  fechaFin: "",
  supervisor: "todos",
  agente: "todos",
  estado: "todos",
});

export const SEGUIMIENTOS = ["#38BDF8", "#818CF8", "#C084FC", "#F472B6", "#FB923C", "#FACC15", "#F87171"].map((color, i) => ({
  dia: i + 1,
  nombre: `Seguimiento Día ${i + 1}`,
  color,
}));

export const seguimientoDe = (dia: number | null) => SEGUIMIENTOS.find((s) => s.dia === dia) ?? null;
