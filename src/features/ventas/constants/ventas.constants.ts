import { CircleCheck, Filter, User, Users2, type LucideIcon } from "lucide-react";

export type VentasTabId = "general" | "asignaciones" | "validacion" | "instaladas";

export type VentasTab = {
  id: VentasTabId;
  label: string;
  icon: LucideIcon;
  count?: number;
  countTone?: "brand" | "warning";
};

export const VENTAS_ADMIN_TABS: VentasTab[] = [
  { id: "general", label: "Listado general", icon: Users2, count: 148, countTone: "brand" },
  { id: "asignaciones", label: "Mis asignaciones", icon: User },
  { id: "validacion", label: "En validación backoffice", icon: Filter, count: 19, countTone: "warning" },
  { id: "instaladas", label: "Instaladas / Exitosas", icon: CircleCheck },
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

export const VENTAS_TIPOS_FECHA: VentasOption[] = [
  { value: "creacion", label: "Fecha de creación" },
  { value: "instalacion", label: "Fecha de instalación" },
  { value: "recupero", label: "Fecha de recupero" },
];

export const VENTAS_SUPERVISORES: VentasOption[] = [
  { value: "todos", label: "Todos los supervisores" },
  { value: "abigail", label: "Abigail Supervisora" },
];

export const VENTAS_AGENTES: VentasOption[] = [
  { value: "todos", label: "Todos los asesores (148)" },
];

export type VentaEstadoColor =
  | "verde"
  | "rojo"
  | "celeste"
  | "morado"
  | "mostaza"
  | "rosado"
  | "amarillo";

export type VentaEstado = VentasOption & { color: VentaEstadoColor };

export const VENTAS_ESTADOS_BASE: VentaEstado[] = [
  { value: "cancelado", label: "Cancelado", color: "verde" },
  { value: "instalado", label: "Instalado", color: "rojo" },
  { value: "agendado-es", label: "Agendado ES", color: "celeste" },
  { value: "estafado-timo", label: "Estafado o timo", color: "morado" },
  { value: "no-quiere-nd", label: "No quiere ND", color: "mostaza" },
  { value: "tiene-comercial", label: "Tiene comercial", color: "rojo" },
  { value: "no-ingresa-llamada", label: "No ingresa la llamada", color: "rosado" },
  { value: "timbra-no-contesta", label: "Timbra pero no contesta", color: "amarillo" },
];

export const VENTAS_ESTADO_ESTILOS: Record<VentaEstadoColor | "neutro", { badge: string; row: string }> = {
  verde: {
    badge: "border-emerald-300 bg-white text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300",
    row: "bg-emerald-200 hover:bg-emerald-300 dark:bg-[color-mix(in_oklab,var(--color-emerald-500)_28%,var(--color-slate-900))] dark:hover:bg-[color-mix(in_oklab,var(--color-emerald-500)_36%,var(--color-slate-900))]",
  },
  rojo: {
    badge: "border-rose-300 bg-white text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300",
    row: "bg-rose-200 hover:bg-rose-300 dark:bg-[color-mix(in_oklab,var(--color-rose-500)_28%,var(--color-slate-900))] dark:hover:bg-[color-mix(in_oklab,var(--color-rose-500)_36%,var(--color-slate-900))]",
  },
  celeste: {
    badge: "border-sky-300 bg-white text-sky-700 dark:border-sky-500/30 dark:bg-sky-500/15 dark:text-sky-300",
    row: "bg-sky-200 hover:bg-sky-300 dark:bg-[color-mix(in_oklab,var(--color-sky-500)_28%,var(--color-slate-900))] dark:hover:bg-[color-mix(in_oklab,var(--color-sky-500)_36%,var(--color-slate-900))]",
  },
  morado: {
    badge: "border-violet-300 bg-white text-violet-700 dark:border-violet-500/30 dark:bg-violet-500/15 dark:text-violet-300",
    row: "bg-violet-200 hover:bg-violet-300 dark:bg-[color-mix(in_oklab,var(--color-violet-500)_28%,var(--color-slate-900))] dark:hover:bg-[color-mix(in_oklab,var(--color-violet-500)_36%,var(--color-slate-900))]",
  },
  mostaza: {
    badge: "border-amber-300 bg-white text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300",
    row: "bg-amber-200 hover:bg-amber-300 dark:bg-[color-mix(in_oklab,var(--color-amber-500)_28%,var(--color-slate-900))] dark:hover:bg-[color-mix(in_oklab,var(--color-amber-500)_36%,var(--color-slate-900))]",
  },
  rosado: {
    badge: "border-pink-300 bg-white text-pink-700 dark:border-pink-500/30 dark:bg-pink-500/15 dark:text-pink-300",
    row: "bg-pink-200 hover:bg-pink-300 dark:bg-[color-mix(in_oklab,var(--color-pink-500)_28%,var(--color-slate-900))] dark:hover:bg-[color-mix(in_oklab,var(--color-pink-500)_36%,var(--color-slate-900))]",
  },
  amarillo: {
    badge: "border-yellow-300 bg-white text-yellow-700 dark:border-yellow-500/30 dark:bg-yellow-500/15 dark:text-yellow-300",
    row: "bg-yellow-200 hover:bg-yellow-300 dark:bg-[color-mix(in_oklab,var(--color-yellow-500)_28%,var(--color-slate-900))] dark:hover:bg-[color-mix(in_oklab,var(--color-yellow-500)_36%,var(--color-slate-900))]",
  },
  neutro: {
    badge: "border-slate-200 bg-slate-100 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300",
    row: "bg-white hover:bg-slate-50 dark:bg-slate-900 dark:hover:bg-slate-800",
  },
};

export const VENTAS_REGISTROS_POR_PAGINA = [10, 25, 50];

export const VENTAS_ESTADOS: VentasOption[] = [
  { value: "todos", label: "Todos los estados" },
  ...VENTAS_ESTADOS_BASE.map(({ value, label }) => ({ value, label })),
];

export const VENTAS_FILTROS_INICIALES: VentasFiltrosState = {
  tipoFecha: "creacion",
  fechaInicio: "",
  fechaFin: "",
  supervisor: "todos",
  agente: "todos",
  estado: "todos",
};
