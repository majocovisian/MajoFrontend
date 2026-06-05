# 🏗️ ARCHITECTURE.md — Arquitectura Técnica Detallada

> **Majo Covisian Group — Frontend v0.1.0**
> Plan de arquitectura completo: estructura de features, tipos, mocks, providers, servicios y convenciones.

[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?style=flat-square&logo=typescript)](.)
[![Feature-Based](https://img.shields.io/badge/Arquitectura-Feature--Based-0061bd?style=flat-square)](.)
[![Next.js App Router](https://img.shields.io/badge/Next.js-App_Router-000?style=flat-square&logo=nextdotjs)](.)

---

## 📋 Índice

1. [Decisiones de Arquitectura](#1-decisiones-de-arquitectura)
2. [Árbol de Directorios Completo](#2-árbol-de-directorios-completo)
3. [Capa `app/` — Solo Pages](#3-capa-app--solo-pages)
4. [Capa `features/` — Lógica por Módulo](#4-capa-features--lógica-por-módulo)
5. [Capa `types/` — Interfaces Globales](#5-capa-types--interfaces-globales)
6. [Capa `mocks/` — Datos de Prueba](#6-capa-mocks--datos-de-prueba)
7. [Capa `lib/` — Utilidades Globales](#7-capa-lib--utilidades-globales)
8. [Capa `hooks/` — Hooks Globales](#8-capa-hooks--hooks-globales)
9. [Capa `components/` — Componentes Compartidos](#9-capa-components--componentes-compartidos)
10. [Providers y Configuración Global](#10-providers-y-configuración-global)
11. [Proxy y Autenticación](#11-proxy-y-autenticación)
12. [Convenciones de Código](#12-convenciones-de-código)
13. [Variables de Entorno](#13-variables-de-entorno-env)

---

## 1. Decisiones de Arquitectura

### ¿Por qué Feature-Based?

La arquitectura actual coloca los componentes dentro de las rutas del App Router (`app/(dashboard)/modulo/_components/`). Esto genera:

- ❌ Componentes imposibles de reutilizar entre módulos
- ❌ Lógica de negocio mezclada con la capa de navegación
- ❌ Hooks y servicios dispersos sin organización
- ❌ Tipos y mocks sin estructura

La arquitectura **Feature-Based** resuelve esto:

```
app/          →  Solo declara las rutas (page.tsx puro)
features/     →  Todo lo que vive dentro de una sección
types/        →  Contratos de datos centralizados
mocks/        →  Simulación de API organizada
lib/          →  Utilidades y clientes globales
```

### Principio fundamental

```
page.tsx  →  detecta rol  →  renderiza <FeatureComponent />
                              ↓
                         features/[modulo]/components/
                              ↓
                         usa hooks de features/[modulo]/hooks/
                              ↓
                         que llaman a features/[modulo]/services/
                              ↓
                         que usan lib/api.ts o mocks/[modulo].mock.ts
```

---

## 2. Árbol de Directorios Completo

```
src/
│
├── app/                                    # SOLO PAGES + LAYOUTS (Next.js App Router)
│   ├── (auth)/
│   │   ├── login/
│   │   │   └── page.tsx
│   │   └── register/
│   │       └── page.tsx
│   ├── (dashboard)/
│   │   ├── layout.tsx                      # Importa DashboardLayoutShell desde features/layout
│   │   ├── menu_principal/page.tsx
│   │   ├── asistencia/page.tsx
│   │   ├── reporte_diario/page.tsx
│   │   ├── estadisticas/page.tsx
│   │   ├── ranking/page.tsx
│   │   ├── empleados/page.tsx
│   │   ├── equipos/page.tsx
│   │   ├── comision/page.tsx
│   │   ├── noticias/page.tsx
│   │   ├── chat/page.tsx
│   │   ├── documentos/page.tsx
│   │   ├── facturas/page.tsx
│   │   ├── honorarios/page.tsx
│   │   ├── exportar/page.tsx
│   │   ├── justificaciones/page.tsx
│   │   ├── formularios/page.tsx
│   │   ├── tareas/page.tsx
│   │   └── perfil/page.tsx
│   ├── globals.css
│   ├── layout.tsx                          # Root layout → ThemeProvider + Toaster
│   └── page.tsx                            # redirect('/login')
│
├── features/                               # LÓGICA DE NEGOCIO POR MÓDULO
│   │
│   ├── layout/                             # Shell visual del dashboard
│   │   ├── components/
│   │   │   ├── DashboardLayoutShell.tsx    # SidebarProvider + Navbar + Sidebar + main scrollable
│   │   │   ├── DashboardNavbar.tsx         # Top bar responsive + tema + perfil
│   │   │   ├── DashboardNotificationsPopover.tsx # Popover compacto de notificaciones
│   │   │   ├── DashboardSidebar.tsx        # Navegación por rol, collapsible y mobile sheet
│   │   │   ├── DashboardSidebarAccount.tsx # Acciones de cuenta
│   │   │   ├── DashboardSidebarBrand.tsx   # Logos expandido/colapsado
│   │   │   ├── DashboardSidebarNav.tsx     # Secciones e items de navegación
│   │   │   └── DashboardSidebarProfile.tsx # Resumen del usuario activo
│   │   ├── hooks/
│   │   │   ├── useLayoutNavigation.ts      # Filtra secciones por rol y ruta activa
│   │   │   └── useLayoutSession.ts         # Lee userRole, perfil mock y logout
│   │   ├── constants/
│   │   │   └── layout.constants.ts         # Secciones, rutas, iconos, anchos y labels de rol
│   │   └── types/
│   │       └── layout.types.ts             # Contratos de usuario, rol y navegación
│   │
│   ├── auth/
│   │   ├── components/
│   │   │   ├── LoginForm.tsx
│   │   │   ├── SignupForm.tsx
│   │   │   └── ThemeToggle.tsx
│   │   ├── hooks/
│   │   │   ├── useAuth.ts                  # Login, logout, getRole
│   │   │   └── useSession.ts               # Leer/guardar sesión
│   │   └── services/
│   │       └── authService.ts              # POST /auth/login, POST /auth/register
│   │
│   ├── dashboard/
│   │   ├── components/
│   │   │   ├── AdminDashboard.tsx          # KPIs + gráfico área
│   │   │   ├── EmpleadoDashboard.tsx       # Botones asistencia + calendario
│   │   │   ├── KpiCard.tsx                 # Componente reutilizable de métrica
│   │   │   └── AttendanceChart.tsx         # AreaChart con períodos
│   │   ├── hooks/
│   │   │   ├── useDashboardKpis.ts         # Fetching de KPIs del día
│   │   │   └── useClock.ts                 # Reloj en tiempo real (setInterval)
│   │   └── services/
│   │       └── dashboardService.ts         # GET /dashboard/kpis, GET /dashboard/chart
│   │
│   ├── asistencia/
│   │   ├── components/
│   │   │   ├── AsistenciaTable.tsx         # Tabla de registros del día
│   │   │   ├── AsistenciaFilters.tsx       # Fecha + búsqueda
│   │   │   ├── AsistenciaKpis.tsx          # Mini KPIs (presentes, tardanzas, ausentes)
│   │   │   ├── RegistroBotonesPanel.tsx    # Entrada, Break, Almuerzo, Baño, Salida
│   │   │   └── AttendanceCalendar.tsx      # Calendario mensual de estados
│   │   ├── hooks/
│   │   │   ├── useAsistencia.ts            # Listado + filtros
│   │   │   └── useRegistroAsistencia.ts    # Marcar entrada/salida/break
│   │   └── services/
│   │       └── asistenciaService.ts        # GET /asistencia, POST /asistencia/registro
│   │
│   ├── estadisticas/
│   │   ├── components/
│   │   │   ├── EstadisticasCalendar.tsx    # Calendario con colores por estado
│   │   │   ├── EstadisticasFilters.tsx     # 9 filtros en cascada
│   │   │   └── EstadisticasTabs.tsx        # Asistencia / Historial / Detalle
│   │   ├── hooks/
│   │   │   └── useEstadisticas.ts
│   │   └── services/
│   │       └── estadisticasService.ts      # GET /estadisticas?filtros...
│   │
│   ├── empleados/
│   │   ├── components/
│   │   │   ├── EmpleadosTable.tsx          # Tabla con acciones
│   │   │   ├── EmpleadosKpis.tsx           # Total / Activos / Inactivos
│   │   │   ├── EmpleadoViewModal.tsx       # Modal ficha completa
│   │   │   ├── EmpleadoFormModal.tsx       # Modal crear/editar
│   │   │   └── EmpleadoLibretaModal.tsx    # Modal calendario asistencia individual
│   │   ├── hooks/
│   │   │   ├── useEmpleados.ts             # CRUD + búsqueda
│   │   │   └── useEmpleadoForm.ts          # Estado del formulario
│   │   └── services/
│   │       └── empleadosService.ts         # GET/POST/PUT/DELETE /empleados
│   │
│   ├── equipos/
│   │   ├── components/
│   │   │   ├── AdminEquipos.tsx            # CRUD de equipos + filtros
│   │   │   ├── SupervisorEquipos.tsx       # Vista lectura reutilizando AdminEquipos
│   │   │   ├── EquipoCard.tsx              # Card de equipo con métricas
│   │   │   ├── EquipoDetailsModal.tsx      # Detalle completo, supervisor y miembros
│   │   │   ├── EquipoFormModal.tsx         # Crear/editar equipo + selección de miembros
│   │   │   └── EquipoDeleteConfirmModal.tsx # Confirmación de eliminación
│   │   ├── hooks/
│   │   │   └── useEquipos.ts               # Estado local + CRUD de equipos
│   │   └── services/
│   │       └── equiposService.ts           # Mock API + buildEquipo
│   │
│   ├── comision/
│   │   ├── components/
│   │   │   ├── ComisionMetrics.tsx         # Tarjetas de métricas (ventas, cierres)
│   │   │   ├── VentasTable.tsx             # Tabla de asesores con botón drill-down
│   │   │   ├── ConversionTable.tsx         # Tabla de conversiones con edición
│   │   │   └── VentaFormModal.tsx          # Modal agregar/editar venta
│   │   ├── hooks/
│   │   │   ├── useComisiones.ts
│   │   │   └── useVentas.ts
│   │   └── services/
│   │       └── comisionService.ts          # GET /ventas, POST /ventas, PUT /ventas/:id
│   │
│   ├── ranking/
│   │   ├── components/
│   │   │   ├── ProfileCard.jsx            # Card 3D con tilt y brillo holográfico
│   │   │   ├── RankingPodio.tsx            # Top 3 con ProfileCard y tilt por mouse
│   │   │   ├── RankingKpis.tsx             # KPIs de asistencia, ventas y meta
│   │   │   ├── RankingTable.tsx            # Lista posiciones 4+
│   │   │   └── RankingContainer.tsx        # Header, tabs asistencia/ventas y composición
│   │   ├── hooks/
│   │   │   └── useRanking.ts
│   │   └── services/
│   │       └── rankingService.ts           # GET /ranking?tipo=asistencia&periodo=mes
│   │
│   ├── noticias/
│   │   ├── components/
│   │   │   ├── NoticiasBanner.tsx          # Banner principal editable
│   │   │   ├── NoticiasCard.tsx            # Tarjeta de noticia
│   │   │   ├── JokesSection.tsx            # Sección chistes con likes/dislikes
│   │   │   ├── RankingModal.tsx            # Modal Top 20
│   │   │   ├── BasesModal.tsx              # Modal bases sorteo
│   │   │   └── NoticiaAdminModal.tsx       # Modal editar banner (solo admin)
│   │   ├── hooks/
│   │   │   ├── useNoticias.ts
│   │   │   └── useJokes.ts
│   │   └── services/
│   │       └── noticiasService.ts          # GET/POST/PUT/DELETE /noticias
│   │
│   ├── chat/
│   │   ├── components/
│   │   │   ├── ChatLayout.tsx              # Layout split: sidebar + mensajes
│   │   │   ├── ChatContactList.tsx         # Lista de contactos con búsqueda
│   │   │   ├── ChatMessages.tsx            # Historial de mensajes con scroll
│   │   │   ├── MessageBubble.tsx           # Burbuja de mensaje + menú editar/eliminar
│   │   │   └── ChatInput.tsx               # Input + botón send + audio (mock)
│   │   ├── hooks/
│   │   │   ├── useChat.ts                  # Gestión del chat activo
│   │   │   └── useChatMessages.ts          # CRUD de mensajes + persistencia
│   │   └── services/
│   │       └── chatService.ts              # GET /mensajes/:contactoId, POST /mensajes
│   │
│   ├── documentos/
│   │   ├── components/
│   │   │   ├── DocumentosTable.tsx         # Tabla con filtros
│   │   │   └── DocumentoUploadModal.tsx    # Modal upload con selector de supervisor/área
│   │   ├── hooks/
│   │   │   └── useDocumentos.ts
│   │   └── services/
│   │       └── documentosService.ts        # GET/POST/DELETE /documentos + Azure upload
│   │
│   ├── facturas/
│   │   ├── components/
│   │   │   ├── FacturasTable.tsx
│   │   │   └── FacturaUploadModal.tsx
│   │   ├── hooks/
│   │   │   └── useFacturas.ts
│   │   └── services/
│   │       └── facturasService.ts          # GET/POST/PUT/DELETE /facturas
│   │
│   ├── honorarios/
│   │   ├── components/
│   │   │   ├── HonorariosTable.tsx
│   │   │   └── HonorarioUploadModal.tsx
│   │   ├── hooks/
│   │   │   └── useHonorarios.ts
│   │   └── services/
│   │       └── honorariosService.ts        # GET/POST/PUT /honorarios
│   │
│   ├── exportar/
│   │   ├── components/
│   │   │   ├── ExportCard.tsx              # Tarjeta por tipo de reporte
│   │   │   └── ExportProgressModal.tsx     # Modal con progress bar animada
│   │   ├── hooks/
│   │   │   └── useExport.ts                # Lógica de descarga + progreso
│   │   └── services/
│   │       └── exportService.ts            # POST /exportar/:tipo → blob download
│   │
│   ├── justificaciones/
│   │   ├── components/
│   │   │   ├── JustificacionesContainer.tsx # Tabs, KPIs y grillas de tres columnas por estado
│   │   │   ├── JustificacionCard.tsx        # Card uniforme de solicitud con acciones
│   │   │   ├── JustificacionDocumentModal.tsx # Preview administrativo, abrir y descargar PDF
│   │   │   └── JustificacionModals.tsx      # Aprobar/Rechazar
│   │   ├── hooks/
│   │   │   └── useJustificaciones.ts
│   │   └── services/
│   │       └── justificacionesService.ts   # GET/PUT /justificaciones
│   │
│   ├── formularios/
│   │   ├── components/
│   │   │   ├── FormulariosCatalogo.tsx     # Tabla de opciones por categoría
│   │   │   └── CatalogoItem.tsx            # Item con edición inline + drag handle
│   │   ├── hooks/
│   │   │   └── useCatalogo.ts              # CRUD + reordenamiento
│   │   └── services/
│   │       └── formulariosService.ts       # GET/POST/PUT/DELETE /catalogo/:categoria
│   │
│   ├── tareas/
│   │   ├── components/
│   │   │   ├── TareasContainer.tsx         # Vista por rol, KPIs, filtros y grilla
│   │   │   ├── TareaStatusTabs.tsx         # Barra compacta de filtros por estado
│   │   │   ├── TareaCard.tsx               # Card compacta con acciones por estado
│   │   │   ├── TareaDetailsModal.tsx       # Detalle completo, evidencia e historial
│   │   │   ├── TareaCreateModal.tsx        # Crear/asignar tarea desde admin
│   │   │   ├── TareaCompleteModal.tsx      # Entrega con evidencia
│   │   │   ├── TareaReviewModal.tsx        # Aprobar o devolver entrega
│   │   │   └── TareaDeleteModal.tsx        # Eliminación administrativa
│   │   ├── hooks/
│   │   │   └── useTareas.ts                # Estado local + acciones del flujo
│   │   └── services/
│   │       └── tareasService.ts            # Mock API create/submit/review/cancel
│   │
│   └── perfil/
│       ├── components/
│       │   ├── UserPerfil.tsx              # Layout completo del perfil
│       │   ├── PerfilAvatar.tsx            # Foto + overlay de edición
│       │   ├── PerfilInfoPersonal.tsx      # Datos personales (DNI, nacimiento, etc.)
│       │   ├── PerfilInfoLaboral.tsx       # Cargo, área, campaña, horario
│       │   └── PerfilInfoBancaria.tsx      # Banco, cuenta, CCI
│       ├── hooks/
│       │   └── usePerfil.ts
│       └── services/
│           └── perfilService.ts            # GET /perfil/:id, PUT /perfil/:id
│
├── components/
│   ├── shared/
│   │   ├── sidebarmajo.tsx                 # Sidebar colapsable con roles
│   │   ├── navbar.tsx                      # Top bar
│   │   └── attendanceCalendar.tsx          # Calendario mensual compartido
│   └── ui/                                 # shadcn/ui — NO EDITAR
│       ├── avatar.tsx
│       ├── badge.tsx
│       ├── button.tsx
│       ├── calendar.tsx
│       ├── card.tsx
│       ├── chart.tsx
│       ├── checkbox.tsx
│       ├── collapsible.tsx
│       ├── dialog.tsx
│       ├── dropdown-menu.tsx
│       ├── field.tsx
│       ├── input.tsx
│       ├── label.tsx
│       ├── popover.tsx
│       ├── progress.tsx
│       ├── scroll-area.tsx
│       ├── select.tsx
│       ├── separator.tsx
│       ├── sheet.tsx
│       ├── sidebar.tsx
│       ├── skeleton.tsx
│       ├── sonner.tsx
│       ├── switch.tsx
│       ├── table.tsx
│       ├── tabs.tsx
│       ├── textarea.tsx
│       └── tooltip.tsx
│
├── types/                                  # INTERFACES TYPESCRIPT GLOBALES
│   ├── auth.types.ts
│   ├── notificacion.types.ts
│   ├── empleado.types.ts
│   ├── asistencia.types.ts
│   ├── comision.types.ts
│   ├── equipo.types.ts
│   ├── documento.types.ts
│   ├── noticia.types.ts
│   ├── chat.types.ts
│   ├── tarea.types.ts
│   ├── factura.types.ts
│   ├── honorario.types.ts
│   ├── justificacion.types.ts
│   ├── ranking.types.ts
│   └── catalogo.types.ts
│
├── mocks/                                  # DATOS DE PRUEBA POR ENTIDAD
│   ├── notificaciones.mock.ts
│   ├── empleados.mock.ts
│   ├── asistencia.mock.ts
│   ├── comision.mock.ts
│   ├── equipos.mock.ts
│   ├── documentos.mock.ts
│   ├── noticias.mock.ts
│   ├── chat.mock.ts
│   ├── tareas.mock.ts
│   ├── facturas.mock.ts
│   ├── honorarios.mock.ts
│   ├── justificaciones.mock.ts
│   ├── ranking.mock.ts
│   └── catalogo.mock.ts
│
├── lib/
│   ├── utils.ts                            # cn(), formatDate(), formatCurrency()
│   ├── constants.ts                        # ROLES, CAMPANIAS, ESTADOS globales
│   ├── api.ts                              # Axios instance con interceptores
│   └── socket.ts                           # Socket.io client
│
├── hooks/
│   ├── use-mobile.ts
│   ├── use-auth.ts
│   └── use-clock.ts
│
└── proxy.ts                                # Next.js proxy / route guards
```

---

## 3. Capa `app/` — Solo Pages

### Regla fundamental

> **`page.tsx` no tiene lógica.** Solo importa, detecta el rol y delega al componente correcto.

```tsx
// src/app/(dashboard)/comision/page.tsx
"use client";
import { useEffect, useState } from "react";
import { AdminComision } from "@/features/comision/components/AdminComision";
import { SupervisorComision } from "@/features/comision/components/SupervisorComision";
import { EmpleadoComision } from "@/features/comision/components/EmpleadoComision";

export default function ComisionPage() {
  const [role, setRole] = useState<string | null>(null);

  useEffect(() => {
    setRole(localStorage.getItem("userRole"));
  }, []);

  if (!role) return null; // o <LoadingSkeleton />

  if (role === "admin") return <AdminComision />;
  if (role === "supervisor") return <SupervisorComision />;
  return <EmpleadoComision />;
}
```

### Layout del Dashboard

```tsx
// src/app/(dashboard)/layout.tsx
import { DashboardLayoutShell } from "@/features/layout/components/DashboardLayoutShell";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <DashboardLayoutShell>{children}</DashboardLayoutShell>;
}
```

El shell completo del dashboard vive en `features/layout`. El archivo especial de Next.js se mantiene pequeño para respetar el App Router: solo declara la frontera de layout y delega la UI compartida a un Client Component.

---

## 4. Capa `features/` — Lógica por Módulo

### Estructura interna de cada feature

```
features/[modulo]/
├── components/         # Componentes visuales del módulo
├── hooks/              # Lógica + estado del módulo
└── services/           # Llamadas HTTP del módulo
```

### Ejemplo completo — Feature `empleados`

#### `services/empleadosService.ts`

```typescript
import { api } from "@/lib/api";
import type {
  Empleado,
  CreateEmpleadoDto,
  UpdateEmpleadoDto,
} from "@/types/empleado.types";

export const empleadosService = {
  getAll: () => api.get<Empleado[]>("/empleados"),

  getById: (id: number) => api.get<Empleado>(`/empleados/${id}`),

  create: (data: CreateEmpleadoDto) => api.post<Empleado>("/empleados", data),

  update: (id: number, data: UpdateEmpleadoDto) =>
    api.put<Empleado>(`/empleados/${id}`, data),

  softDelete: (id: number) => api.delete(`/empleados/${id}`),

  restore: (id: number) => api.patch(`/empleados/${id}/restore`),
};
```

#### `hooks/useEmpleados.ts`

```typescript
import { useState, useEffect } from "react";
import { empleadosService } from "../services/empleadosService";
import { empleadosMock } from "@/mocks/empleados.mock";
import type { Empleado } from "@/types/empleado.types";

const USE_MOCK = process.env.NODE_ENV === "development";

export function useEmpleados() {
  const [empleados, setEmpleados] = useState<Empleado[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    const load = async () => {
      if (USE_MOCK) {
        setEmpleados(empleadosMock);
        setIsLoading(false);
        return;
      }
      try {
        const { data } = await empleadosService.getAll();
        setEmpleados(data);
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, []);

  const filtered = empleados.filter((e) =>
    e.nombre.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  const deleteEmpleado = async (id: number) => {
    setEmpleados((prev) => prev.filter((e) => e.id !== id));
    if (!USE_MOCK) await empleadosService.softDelete(id);
  };

  return {
    empleados: filtered,
    isLoading,
    searchTerm,
    setSearchTerm,
    deleteEmpleado,
  };
}
```

---

## 5. Capa `types/` — Interfaces Globales

> Todos los tipos deben definirse aquí. Los features importan desde `@/types/`.

### `src/types/empleado.types.ts`

```typescript
export type RolEmpleado = "admin" | "supervisor" | "employee";
export type TipoEmpleado = "Administrador" | "Estructura" | "Empleado";
export type EstadoEmpleado = "Activo" | "Inactivo";
export type TipoContrato = "normal" | "externo" | "practicante";
export type Campania = "Vodafone" | "Slamin" | "Común";
export type Puesto =
  | "Asesor"
  | "Vendedor"
  | "Cerrador"
  | "Soporte"
  | "Fidelización"
  | "Backoffice";

export interface Empleado {
  id: number;
  codigo: string; // MC-001
  nombre: string;
  email: string;
  tipo: TipoEmpleado;
  rol: RolEmpleado;
  puesto: Puesto;
  status: EstadoEmpleado;
  horario: string;
  campania: Campania;
  supervisorId?: number;
  photoUrl?: string;
  esPadreMadre: boolean;
  tipoContrato: TipoContrato;
  fechaIngreso: string; // ISO Date
  dni?: string;
  telefono?: string;
  direccion?: string;
  banco?: string;
  cuentaBancaria?: string;
  cci?: string;
  ruc?: string;
  createdAt?: string;
}

export interface CreateEmpleadoDto extends Omit<
  Empleado,
  "id" | "codigo" | "createdAt"
> {}

export interface UpdateEmpleadoDto extends Partial<CreateEmpleadoDto> {}
```

### `src/types/asistencia.types.ts`

```typescript
export type EstadoAsistencia =
  | "Puntual"
  | "Tardanza"
  | "Ausente"
  | "Vacaciones"
  | "Feriado";

export interface RegistroAsistencia {
  id: number;
  empleadoId: number;
  empleadoNombre: string;
  fecha: string; // YYYY-MM-DD
  estado: EstadoAsistencia;
  horaEntrada?: string; // HH:MM
  horaSalida?: string;
  inicioBeak?: string;
  finBreak?: string;
  inicioAlmuerzo?: string;
  finAlmuerzo?: string;
  tiempoBanoSegundos?: number;
  observacion?: string;
}

export interface DiaCalendario {
  dia: number;
  valor?: string; // "06:48" o "FALTA"
  tipo: EstadoAsistencia | "none";
  subtexto?: string;
  hoy?: boolean;
  esMesActual: boolean;
}

export interface KpisAsistencia {
  empleadosActivos: number;
  asistenciaHoyPct: number;
  tardanzasHoy: number;
  ausentesHoy: number;
}
```

### `src/types/comision.types.ts`

```typescript
export type EstadoVenta =
  | "Activa"
  | "FIRMADO"
  | "CIERRE COMPLETO"
  | "Cancelada";

export interface Venta {
  id: number;
  empleadoId: number;
  supervisorId: number;
  dniCliente: string;
  nombreCliente: string;
  campana: string;
  operadorDonante: string;
  operadorContrata: string;
  estado: EstadoVenta;
  fechaVenta: string;
  montoComision?: number;
}

export interface MetricasComision {
  ventasTotales: number;
  ventasFirmadas: number;
  cierresCompletos: number;
  canceladas: number;
}

export interface AsesorResumen {
  id: number;
  nombre: string;
  campana: string;
  estado: string;
  fecha: string;
}
```

### `src/types/auth.types.ts`

```typescript
export type UserRole = "admin" | "supervisor" | "employee";

export interface UserCredentials {
  email: string;
  password: string;
}

export interface AuthUser {
  id: number;
  nombre: string;
  email: string;
  rol: UserRole;
  photoUrl?: string;
  token?: string;
}

export interface LoginResponse {
  user: AuthUser;
  token: string;
}
```

### `src/types/chat.types.ts`

```typescript
export type TipoMensaje = "texto" | "archivo" | "audio";

export interface Mensaje {
  id: number;
  remitenteId: string;
  destinatarioId: string;
  texto: string;
  tipo: TipoMensaje;
  fileUrl?: string;
  editado: boolean;
  eliminado: boolean;
  hora: string;
  createdAt?: string;
}

export interface Contacto {
  id: string;
  nombre: string;
  avatar?: string;
  cargo: string;
  ultimoMensaje?: string;
  horaUltimoMensaje?: string;
  mensajesNoLeidos?: number;
}
```

### `src/types/documento.types.ts`

```typescript
export interface Documento {
  id: string;
  nombre: string;
  supervisorId: string;
  supervisor: string;
  area: string;
  descripcion: string;
  mes: string; // enero_2026
  fileUrl?: string;
  foto?: string;
  fechaSubida: string;
}

export interface Factura {
  id: number;
  empleadoId: number;
  empleado: string;
  ruc: string;
  monto: number;
  estado: "Pagado" | "Pendiente";
  fecha: string;
  fileUrl: string | null;
}

export interface ReciboHonorarios {
  id: number;
  empleadoId: number;
  empleado: string;
  estado: "Subido" | "En Proceso" | "No subido";
  fecha: string;
  mesPeriodo?: string;
  fileUrl?: string;
  monto?: number;
}
```

### `src/types/noticia.types.ts`

```typescript
export type TipoNoticia = "banner" | "card" | "chiste";

export interface Noticia {
  id: number;
  titulo: string;
  descripcion: string;
  imageUrl?: string;
  tag?: string;
  color?: string;
  tipo: TipoNoticia;
  activa: boolean;
  autorId?: number;
  createdAt: string;
}

export interface Chiste {
  id: number;
  author: string;
  initials: string;
  ago: string;
  text: string;
  likes: number;
  dislikes: number;
}

export interface BannerPrincipal {
  title: string;
  description: string;
  image: string;
  tag: string;
}
```

### `src/types/ranking.types.ts`

```typescript
export type TipoRanking = "asistencia" | "ventas";
export type PeriodoRanking = "semana" | "mes" | "trimestre";

export interface EntradaRanking {
  pos: number;
  nombre: string;
  valor: string; // "100%" o "$12,450"
  area: string;
  pct: number; // 0-100 para la barra de progreso
  avatar: string; // initials 2 letras
  supervisorId?: number;
}
```

---

## 6. Capa `mocks/` — Datos de Prueba

> Los mocks usan los tipos definidos en `@/types/`. Son el "contrato" que el backend deberá cumplir.

### `src/mocks/empleados.mock.ts`

```typescript
import type { Empleado } from "@/types/empleado.types";

export const empleadosMock: Empleado[] = [
  {
    id: 1,
    codigo: "MC-001",
    nombre: "Keneth David Jara Vivela",
    email: "keneth@majocovisian.com",
    tipo: "Administrador",
    rol: "admin",
    puesto: "Backoffice",
    status: "Activo",
    horario: "9:00 am - 19:00 pm",
    campania: "Vodafone",
    esPadreMadre: false,
    tipoContrato: "normal",
    fechaIngreso: "2024-01-15",
    dni: "47123456",
    telefono: "+51 999 111 222",
    banco: "BCP",
    cuentaBancaria: "19012345678901",
    cci: "00219001234567890112",
    ruc: "10471234567",
    photoUrl: "/images/Hu.webp",
  },
  {
    id: 2,
    codigo: "MC-002",
    nombre: "Luis Eduardo Ramírez Rivadeneyra",
    email: "luis@majocovisian.com",
    tipo: "Estructura",
    rol: "supervisor",
    puesto: "Asesor",
    status: "Activo",
    horario: "8:00 am - 17:00 pm",
    campania: "Slamin",
    esPadreMadre: false,
    tipoContrato: "normal",
    fechaIngreso: "2023-06-01",
  },
  {
    id: 3,
    codigo: "MC-003",
    nombre: "Aaron Sanchez Pineda",
    email: "aaron@majocovisian.com",
    tipo: "Empleado",
    rol: "employee",
    puesto: "Vendedor",
    status: "Activo",
    horario: "9:00 am - 18:00 pm",
    campania: "Vodafone",
    supervisorId: 2,
    esPadreMadre: true,
    tipoContrato: "normal",
    fechaIngreso: "2024-03-10",
  },
];
```

### `src/mocks/asistencia.mock.ts`

```typescript
import type {
  RegistroAsistencia,
  KpisAsistencia,
} from "@/types/asistencia.types";

export const registrosMock: RegistroAsistencia[] = [
  {
    id: 1,
    empleadoId: 3,
    empleadoNombre: "Ana Martínez",
    fecha: "2026-05-23",
    estado: "Puntual",
    horaEntrada: "08:00",
    horaSalida: "17:00",
    inicioBeak: "10:15",
    finBreak: "10:30",
    inicioAlmuerzo: "13:00",
    finAlmuerzo: "14:00",
    tiempoBanoSegundos: 900,
  },
  {
    id: 2,
    empleadoId: 4,
    empleadoNombre: "Roberto Pérez",
    fecha: "2026-05-23",
    estado: "Tardanza",
    horaEntrada: "08:14",
    inicioBeak: "10:45",
    finBreak: "11:00",
    inicioAlmuerzo: "13:30",
    finAlmuerzo: "14:30",
    tiempoBanoSegundos: 600,
  },
  {
    id: 3,
    empleadoId: 5,
    empleadoNombre: "Lucia Castro",
    fecha: "2026-05-23",
    estado: "Ausente",
  },
];

export const kpisMock: KpisAsistencia = {
  empleadosActivos: 70,
  asistenciaHoyPct: 94.3,
  tardanzasHoy: 14,
  ausentesHoy: 4,
};
```

### `src/mocks/catalogo.mock.ts`

```typescript
import type { CatalogoItem, CategoriaCatalogo } from "@/types/catalogo.types";

export const catalogoMock: Record<CategoriaCatalogo, CatalogoItem[]> = {
  bancos: [
    { id: 1, nombre: "BCP", orden: 1, activo: true },
    { id: 2, nombre: "BBVA", orden: 2, activo: true },
    { id: 3, nombre: "Scotiabank", orden: 3, activo: true },
    { id: 4, nombre: "Banco Nacional", orden: 4, activo: true },
  ],
  departamentos: [
    { id: 5, nombre: "Lima", orden: 1, activo: true },
    { id: 6, nombre: "Arequipa", orden: 2, activo: true },
    { id: 7, nombre: "Cusco", orden: 3, activo: true },
  ],
  cargos: [
    { id: 8, nombre: "Supervisor", orden: 1, activo: true },
    { id: 9, nombre: "Ejecutivo", orden: 2, activo: true },
    { id: 10, nombre: "Asesor", orden: 3, activo: true },
    { id: 11, nombre: "Vendedor", orden: 4, activo: true },
  ],
};
```

---

## 7. Capa `lib/` — Utilidades Globales

### `src/lib/constants.ts`

```typescript
// Roles del sistema
export const ROLES = {
  ADMIN: "admin",
  SUPERVISOR: "supervisor",
  EMPLOYEE: "employee",
} as const;

// Campañas disponibles
export const CAMPANIAS = ["Vodafone", "Slamin", "Común"] as const;

// Estados de asistencia
export const ESTADOS_ASISTENCIA = {
  PUNTUAL: "Puntual",
  TARDANZA: "Tardanza",
  AUSENTE: "Ausente",
  VACACIONES: "Vacaciones",
  FERIADO: "Feriado",
} as const;

// Estados de ventas
export const ESTADOS_VENTA = {
  ACTIVA: "Activa",
  FIRMADO: "FIRMADO",
  CIERRE_COMPLETO: "CIERRE COMPLETO",
  CANCELADA: "Cancelada",
} as const;

// Rutas del sistema
export const ROUTES = {
  LOGIN: "/login",
  REGISTER: "/register",
  DASHBOARD: "/menu_principal",
  ASISTENCIA: "/asistencia",
  EMPLEADOS: "/empleados",
  EQUIPOS: "/equipos",
  COMISION: "/comision",
  NOTICIAS: "/noticias",
  CHAT: "/chat",
  DOCUMENTOS: "/documentos",
  FACTURAS: "/facturas",
  HONORARIOS: "/honorarios",
  EXPORTAR: "/exportar",
  JUSTIFICACIONES: "/justificaciones",
  FORMULARIOS: "/formularios",
  TAREAS: "/tareas",
  PERFIL: "/perfil",
  RANKING: "/ranking",
  ESTADISTICAS: "/estadisticas",
} as const;

// Colores por estado de asistencia (Tailwind)
export const ESTADO_COLORS: Record<string, string> = {
  Puntual: "bg-emerald-100 text-emerald-700",
  Tardanza: "bg-amber-100 text-amber-700",
  Ausente: "bg-red-100 text-red-700",
  Vacaciones: "bg-blue-100 text-blue-700",
  Feriado: "bg-slate-100 text-slate-600",
};
```

### `src/lib/utils.ts`

```typescript
import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { format, parseISO } from "date-fns";
import { es } from "date-fns/locale";

// Merge de clases Tailwind
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Formatear fecha en español peruano
export function formatDate(
  date: string | Date,
  fmt = "d 'de' MMMM 'de' yyyy",
): string {
  const d = typeof date === "string" ? parseISO(date) : date;
  return format(d, fmt, { locale: es });
}

// Formatear moneda PEN o USD
export function formatCurrency(amount: number, currency = "PEN"): string {
  return new Intl.NumberFormat("es-PE", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
  }).format(amount);
}

// Obtener iniciales de un nombre
export function getInitials(name: string): string {
  return name
    .split(" ")
    .slice(0, 2)
    .map((n) => n[0])
    .join("")
    .toUpperCase();
}
```

### `src/lib/api.ts`

```typescript
import axios from "axios";
import { ROUTES } from "./constants";

export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:3001/api",
  headers: { "Content-Type": "application/json" },
  timeout: 10000,
});

// Request: adjuntar Bearer token
api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("token");
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response: manejar errores globales
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.clear();
      window.location.href = ROUTES.LOGIN;
    }
    return Promise.reject(error);
  },
);
```

### `src/lib/socket.ts`

```typescript
import { io, Socket } from "socket.io-client";

let socket: Socket | null = null;

export function getSocket(): Socket {
  if (!socket) {
    socket = io(process.env.NEXT_PUBLIC_SOCKET_URL || "http://localhost:3001", {
      auth: { token: localStorage.getItem("token") },
      transports: ["websocket"],
      autoConnect: false,
    });
  }
  return socket;
}

export function connectSocket(): void {
  getSocket().connect();
}

export function disconnectSocket(): void {
  socket?.disconnect();
  socket = null;
}
```

---

## 8. Capa `hooks/` — Hooks Globales

### `src/hooks/use-auth.ts`

```typescript
"use client";
import { useState, useEffect } from "react";
import type { UserRole } from "@/types/auth.types";

export function useAuth() {
  const [role, setRole] = useState<UserRole | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem("userRole") as UserRole | null;
    setRole(stored);
    setIsLoaded(true);
  }, []);

  const isAdmin = role === "admin";
  const isSupervisor = role === "supervisor";
  const isEmployee = role === "employee";

  return { role, isAdmin, isSupervisor, isEmployee, isLoaded };
}
```

### `src/hooks/use-clock.ts`

```typescript
"use client";
import { useState, useEffect } from "react";

export function useClock() {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  const timeString = now.toLocaleTimeString("es-PE", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });

  const dateString = now.toLocaleDateString("es-PE", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return { now, timeString, dateString };
}
```

---

## 9. Capa `components/` — Componentes Compartidos

### Layout del dashboard

Estado actual: ✅ migrado a `features/layout`.

`components/shared/navbar.tsx` y `components/shared/sidebarmajo.tsx` fueron eliminados. La UI compartida del dashboard se importa directamente desde `features/layout/components`, y la lógica de navegación por rol vive en `features/layout/constants/layout.constants.ts` y `features/layout/hooks/useLayoutNavigation.ts`.

---

## 10. Providers y Configuración Global

### Root Layout con Providers

```tsx
// src/app/layout.tsx
import { ThemeProvider } from "next-themes";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es" suppressHydrationWarning>
      <body>
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem
          disableTransitionOnChange
        >
          {children}
          <Toaster richColors position="top-right" />
        </ThemeProvider>
      </body>
    </html>
  );
}
```

### Dark Mode

- Implementado con `next-themes`
- Toggle visible en la pantalla de **Registro** (`ThemeToggle.tsx`) y en el **Navbar** del dashboard
- Clases `dark:` disponibles en todos los componentes

---

## 11. Proxy y Autenticación

### Estado actual — Pass-through

```typescript
// src/proxy.ts (actual)
export function proxy() {
  return NextResponse.next(); // ← sin validación
}
```

### Objetivo — JWT Guard

```typescript
// src/proxy.ts (propuesto)
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const PUBLIC_ROUTES = ["/login", "/register"];

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get("token")?.value;

  // Rutas públicas siempre accesibles
  if (PUBLIC_ROUTES.some((r) => pathname.startsWith(r))) {
    return NextResponse.next();
  }

  // Sin token → redirigir a login
  if (!token) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|images).*)"],
};
```

> ⚠️ Para el guard completo se requiere almacenar el JWT en una **cookie httpOnly** en lugar de localStorage.

---

## 12. Convenciones de Código

### Nombres de archivos

| Tipo             | Convención                          | Ejemplo                 |
| ---------------- | ----------------------------------- | ----------------------- |
| Componente React | `PascalCase.tsx`                    | `EmpleadoFormModal.tsx` |
| Hook             | `camelCase.ts` con prefijo `use-`   | `use-auth.ts`           |
| Servicio         | `camelCase.ts` con sufijo `Service` | `empleadosService.ts`   |
| Tipo             | `camelCase.types.ts`                | `empleado.types.ts`     |
| Mock             | `camelCase.mock.ts`                 | `empleados.mock.ts`     |

### Imports: alias `@/`

```typescript
// ✅ Correcto
import { useEmpleados } from "@/features/empleados/hooks/useEmpleados";
import type { Empleado } from "@/types/empleado.types";
import { cn } from "@/lib/utils";

// ❌ Incorrecto
import { useEmpleados } from "../../features/empleados/hooks/useEmpleados";
```

### Directiva `'use client'`

```typescript
// Componentes con useState/useEffect/eventos → 'use client'
"use client";

// Layouts y pages de solo presentación → sin directiva (Server Component)
```

---

## 13. Variables de Entorno `.env`

```env
# Backend API
NEXT_PUBLIC_API_BASE_URL=http://localhost:3001/api

# Autenticación
NEXT_PUBLIC_JWT_SECRET=cambiame_en_produccion

# Azure Blob Storage (Azurite en desarrollo)
NEXT_PUBLIC_AZURE_STORAGE_ACCOUNT=devstoreaccount1
NEXT_PUBLIC_AZURE_CONTAINER_DOCS=documentos
NEXT_PUBLIC_AZURE_CONTAINER_HONORARIOS=honorarios
NEXT_PUBLIC_AZURE_CONTAINER_FACTURAS=facturas
AZURE_STORAGE_CONNECTION_STRING=DefaultEndpointsProtocol=http;AccountName=devstoreaccount1;AccountKey=Eby8vdM02xNOcqFlqUwJPLlmEtlCDXJ1OUzFT50uSRZ6IFsuFq2UKvwGC...

# WebSocket (Socket.io)
NEXT_PUBLIC_SOCKET_URL=http://localhost:3001

# App
NODE_ENV=development
NEXT_PUBLIC_APP_NAME=Majo Covisian Group
```

---

<div align="center">

**ARCHITECTURE.md** · Majo Covisian Group · v0.1.0  
Actualiza este documento ante cualquier cambio estructural significativo.

</div>
