import {
  BarChart3,
  Calendar,
  CalendarClock,
  CheckSquare,
  ClipboardList,
  Database,
  Download,
  FileText,
  Files,
  FolderOpen,
  HandCoins,
  LineChart,
  LayoutDashboard,
  Receipt,
  ReceiptText,
  Toilet,
  Trophy,
  UserPlus,
  Users2,
} from "lucide-react";
import type {
  LayoutNavSection,
  LayoutRole,
  LayoutUser,
} from "@/types/layout.types";

export const DASHBOARD_SIDEBAR_WIDTH = "14rem";
export const DASHBOARD_SIDEBAR_ICON_WIDTH = "4rem";

export const DEFAULT_LAYOUT_ROLE: LayoutRole = "empleado";

export const LAYOUT_ROLE_LABELS: Record<LayoutRole, string> = {
  admin: "Administrador",
  supervisor: "Supervisor",
  empleado: "Empleado",
  practicante: "Practicante",
};

export const DEFAULT_LAYOUT_USER: LayoutUser = {
  name: "Keneth David",
  shortName: "Keneth David",
  initials: "KD",
  role: DEFAULT_LAYOUT_ROLE,
  roleLabel: LAYOUT_ROLE_LABELS.empleado,
  avatarUrl: "https://github.com/shadcn.png",
};

export const LAYOUT_NAV_SECTIONS: LayoutNavSection[] = [
  {
    label: "PRINCIPAL",
    icon: LayoutDashboard,
    roles: ["admin", "supervisor", "empleado", "practicante"],
    items: [
      {
        icon: LayoutDashboard,
        label: "Inicio",
        href: "/inicio",
        roles: ["admin", "supervisor", "empleado", "practicante"],
      },
      {
        icon: FileText,
        label: "Anuncios",
        href: "/noticias",
        roles: ["admin", "supervisor", "empleado", "practicante"],
      },
      {
        icon: Calendar,
        label: "Reporte Diario",
        href: "/control-asistencia",
        roles: ["admin", "supervisor"],
      },
      {
        icon: BarChart3,
        label: "Estadisticas",
        href: "/estadisticas",
        roles: ["admin", "supervisor"],
      },
      {
        icon: CheckSquare,
        label: "Gestion de Tareas",
        href: "/tareas",
        roles: ["empleado", "practicante"],
      },
      {
        icon: Trophy,
        label: "Ranking de Empleados",
        href: "/ranking",
        roles: ["empleado", "supervisor", "admin"],
      },
      {
        icon: Receipt,
        label: "Comisiones y Bonos",
        href: "/comisiones",
        roles: ["empleado"],
      },
      {
        icon: LineChart,
        label: "Ventas",
        href: "/ventas",
        roles: ["empleado"],
      },
      {
        icon: Database,
        label: "Base",
        href: "/bases",
        roles: ["empleado"],
      },
    ],
  },
  {
    label: "GESTION",
    icon: Users2,
    roles: ["admin", "supervisor"],
    items: [
      {
        icon: UserPlus,
        label: "Gestion de Empleados",
        href: "/empleados",
        roles: ["admin"],
      },
      {
        icon: Users2,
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
        href: "/comisiones",
        roles: ["admin", "supervisor"],
      },
      {
        icon: LineChart,
        label: "Ventas",
        href: "/ventas",
        roles: ["admin", "supervisor"],
      },
      {
        icon: Database,
        label: "Base",
        href: "/bases",
        roles: ["admin", "supervisor"],
      },
      {
        icon: ClipboardList,
        label: "Formularios RRHH",
        href: "/formularios-rrhh",
        roles: ["admin", "supervisor"],
      },
      {
        icon: Toilet,
        label: "Gestión de Baños",
        href: "/banos",
        roles: ["admin", "supervisor"],
      },
      {
        icon: CalendarClock,
        label: "Gestión de Tiempos",
        href: "/horarios-feriados",
        roles: ["admin"],
      },
    ],
  },
  {
    label: "DOCUMENTOS",
    icon: Files,
    roles: ["admin", "supervisor"],
    items: [
      {
        icon: Download,
        label: "Exportar Reportes",
        href: "/reportes",
        roles: ["admin", "supervisor"],
      },
      {
        icon: FolderOpen,
        label: "Documentos y Archivos",
        href: "/documentos",
        roles: ["admin"],
      },
      {
        icon: HandCoins,
        label: "Recibos de Honorarios",
        href: "/honorarios",
        roles: ["admin"],
      },
      {
        icon: ReceiptText,
        label: "Facturacion de pago",
        href: "/facturas",
        roles: ["admin"],
      },
    ],
  },
];
