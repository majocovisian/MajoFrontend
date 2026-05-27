import {
  Calendar,
  CheckSquare,
  ClipboardList,
  FileSpreadsheet,
  FileText,
  Files,
  LayoutDashboard,
  MessageSquare,
  Receipt,
  TrendingUp,
  Trophy,
  User,
  Users2,
} from "lucide-react";
import type {
  LayoutNavSection,
  LayoutRole,
  LayoutUser,
} from "../types/layout.types";

export const DASHBOARD_SIDEBAR_WIDTH = "14rem";
export const DASHBOARD_SIDEBAR_ICON_WIDTH = "4rem";

export const DEFAULT_LAYOUT_ROLE: LayoutRole = "employee";

export const LAYOUT_ROLE_LABELS: Record<LayoutRole, string> = {
  admin: "Administrador",
  supervisor: "Supervisor",
  employee: "Empleado",
};

export const DEFAULT_LAYOUT_USER: LayoutUser = {
  name: "Keneth David",
  shortName: "Keneth David",
  initials: "KD",
  role: DEFAULT_LAYOUT_ROLE,
  roleLabel: LAYOUT_ROLE_LABELS.employee,
  avatarUrl: "https://github.com/shadcn.png",
};

export const LAYOUT_NAV_SECTIONS: LayoutNavSection[] = [
  {
    label: "PRINCIPAL",
    icon: LayoutDashboard,
    roles: ["admin", "supervisor", "employee"],
    items: [
      {
        icon: LayoutDashboard,
        label: "Control de Asistencia",
        href: "/menu_principal",
        roles: ["admin", "supervisor", "employee"],
      },
      {
        icon: FileText,
        label: "Comunicaciones",
        href: "/noticias",
        roles: ["employee"],
      },
      {
        icon: Calendar,
        label: "Reporte Diario",
        href: "/asistencia",
        roles: ["admin", "supervisor"],
      },
      {
        icon: TrendingUp,
        label: "Estadisticas",
        href: "/estadisticas",
        roles: ["admin", "supervisor"],
      },
      {
        icon: CheckSquare,
        label: "Gestion de Tareas",
        href: "/tareas",
        roles: ["supervisor", "employee"],
      },
      {
        icon: Trophy,
        label: "Ranking de Empleados",
        href: "/ranking",
        roles: ["admin", "supervisor", "employee"],
      },
      {
        icon: Receipt,
        label: "Comisiones y Bonos",
        href: "/comision",
        roles: ["employee"],
      },
    ],
  },
  {
    label: "GESTION",
    icon: Users2,
    roles: ["admin", "supervisor"],
    items: [
      {
        icon: Users2,
        label: "Gestion de Empleados",
        href: "/empleados",
        roles: ["admin", "supervisor"],
      },
      {
        icon: User,
        label: "Equipos",
        href: "/equipos",
        roles: ["admin", "supervisor"],
      },
      {
        icon: FileText,
        label: "Justificaciones",
        href: "/justificaciones",
        roles: ["admin"],
      },
      {
        icon: CheckSquare,
        label: "Gestion de Tareas",
        href: "/tareas",
        roles: ["admin", "supervisor"],
      },
      {
        icon: Receipt,
        label: "Comisiones y Bonos",
        href: "/comision",
        roles: ["supervisor"],
      },
      {
        icon: ClipboardList,
        label: "Formularios RRHH",
        href: "/formularios",
        roles: ["admin", "supervisor"],
      },
    ],
  },
  {
    label: "DOCUMENTOS",
    icon: Files,
    roles: ["admin", "supervisor"],
    items: [
      {
        icon: FileSpreadsheet,
        label: "Exportar Reportes",
        href: "/exportar",
        roles: ["admin", "supervisor"],
      },
      {
        icon: Files,
        label: "Documentos y Archivos",
        href: "/documentos",
        roles: ["admin"],
      },
      {
        icon: Receipt,
        label: "Recibos de Honorarios",
        href: "/honorarios",
        roles: ["admin"],
      },
      {
        icon: FileText,
        label: "Facturacion de pago",
        href: "/facturas",
        roles: ["admin"],
      },
    ],
  },
  {
    label: "CHAT",
    icon: MessageSquare,
    roles: ["admin", "supervisor", "employee"],
    items: [
      {
        icon: MessageSquare,
        label: "Chat Interno",
        href: "/chat",
        roles: ["admin", "supervisor", "employee"],
      },
    ],
  },
];
