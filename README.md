<div align="center">

<img src="public/images/logo-completo.png" alt="Majo Covisian Group" width="200"/>

# Majo Covisian Group — Frontend

**Sistema integral de gestión de Recursos Humanos para contact centers y equipos de ventas**

[![Next.js](https://img.shields.io/badge/Next.js-16.2.3-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.2.4-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.x-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![shadcn/ui](https://img.shields.io/badge/shadcn%2Fui-4.2.0-000000?style=for-the-badge&logo=shadcnui&logoColor=white)](https://ui.shadcn.com/)

[![Estado](https://img.shields.io/badge/Estado-En_Desarrollo-f59e0b?style=flat-square)](.)
[![Versión](https://img.shields.io/badge/Versión-0.1.0-0061bd?style=flat-square)](.)
[![Licencia](https://img.shields.io/badge/Licencia-Privado-red?style=flat-square)](.)
[![pnpm](https://img.shields.io/badge/pnpm-workspace-F69220?style=flat-square&logo=pnpm&logoColor=white)](https://pnpm.io/)

</div>

---

## 📋 Tabla de Contenidos

- [Descripción](#-descripción)
- [Stack Tecnológico](#-stack-tecnológico)
- [Estructura de Carpetas](#-estructura-de-carpetas)
- [Requisitos Previos](#-requisitos-previos)
- [Instalación y Ejecución](#-instalación-y-ejecución)
- [Variables de Entorno](#️-variables-de-entorno)
- [Gestión del Estado y Servicios](#-gestión-del-estado-y-servicios)
- [Scripts Disponibles](#-scripts-disponibles)
- [Roles del Sistema](#-roles-del-sistema)
- [Módulos del Sistema](#-módulos-del-sistema)
- [Contribución](#-contribución)

---

## 📖 Descripción

**MajoFrontend** es la interfaz web del sistema de gestión interna de **Majo Covisian Group**, empresa del sector de contact centers y ventas. La plataforma permite a administradores, supervisores y empleados gestionar desde un único panel:

- ✅ **Control de asistencia** en tiempo real (entrada, salida, breaks, baño)
- 👥 **Gestión de empleados** y equipos por campaña
- 💰 **Comisiones y ventas** con seguimiento de estados
- 📄 **Documentos, facturas y recibos** de honorarios
- 💬 **Comunicaciones internas** (noticias, chat, tareas)
- 🏆 **Ranking** de empleados por asistencia y ventas
- 📊 **Estadísticas e historial** de asistencia con gráficas

> El proyecto está en desarrollo activo (~80% del frontend completado). Todos los datos de la UI están construidos con mocks tipados, listos para ser reemplazados por llamadas a la API REST del backend.

---

## 🛠 Stack Tecnológico

### Core

| Tecnología                                                                                                       | Versión  | Propósito                                          |
| ---------------------------------------------------------------------------------------------------------------- | -------- | -------------------------------------------------- |
| ![Next.js](https://img.shields.io/badge/-Next.js-000?logo=nextdotjs) **Next.js**                                 | `16.2.3` | Framework React con App Router y Server Components |
| ![React](https://img.shields.io/badge/-React-61DAFB?logo=react&logoColor=black) **React**                        | `19.2.4` | UI con React Compiler habilitado                   |
| ![TypeScript](https://img.shields.io/badge/-TypeScript-3178C6?logo=typescript&logoColor=white) **TypeScript**    | `^5.x`   | Tipado estático en todo el proyecto                |
| ![Tailwind](https://img.shields.io/badge/-Tailwind_CSS-06B6D4?logo=tailwindcss&logoColor=white) **Tailwind CSS** | `^4.x`   | Estilos utilitarios + PostCSS                      |

### UI & Componentes

| Librería           | Versión   | Propósito                                                       |
| ------------------ | --------- | --------------------------------------------------------------- |
| **shadcn/ui**      | `4.2.0`   | Sistema de componentes base (Button, Card, Dialog, Table, etc.) |
| **Radix UI**       | `^1.4.3`  | Primitivos accesibles (Avatar, Dialog, Tooltip, Separator)      |
| **Lucide React**   | `^1.16.0` | Iconografía (30+ íconos usados en toda la app)                  |
| **tw-animate-css** | `^1.4.0`  | Animaciones CSS via Tailwind                                    |

### Datos y Utilidades

| Librería                  | Versión   | Propósito                                         |
| ------------------------- | --------- | ------------------------------------------------- |
| **Recharts**              | `^3.8.1`  | Gráficas de área, barras y líneas en dashboards   |
| **date-fns**              | `^4.1.0`  | Manipulación de fechas con locale español (es-PE) |
| **react-day-picker**      | `^9.14.0` | Calendario interactivo de asistencia              |
| **Sonner**                | `^2.0.7`  | Sistema de notificaciones toast                   |
| **next-themes**           | `^0.4.6`  | Soporte modo claro/oscuro                         |
| **clsx + tailwind-merge** | latest    | Utilidad `cn()` para clases condicionales         |

### Dev Tools

| Herramienta                     | Propósito                            |
| ------------------------------- | ------------------------------------ |
| **pnpm**                        | Gestor de paquetes (workspace)       |
| **ESLint + eslint-config-next** | Linting de código                    |
| **babel-plugin-react-compiler** | React Compiler experimental          |
| **Azurite**                     | Emulador local de Azure Blob Storage |

---

## 📁 Estructura de Carpetas

> ⚠️ **Arquitectura propuesta (refactor):** La estructura actual está siendo migrada a una arquitectura basada en **Features**. El detalle completo del plan de migración se encuentra en [`ARCHITECTURE.md`](./ARCHITECTURE.md).

```
majo-frontend/
├── src/
│   ├── app/                        # Next.js App Router — SOLO pages y layouts
│   │   ├── (auth)/                 # Route group sin sidebar
│   │   │   ├── login/page.tsx
│   │   │   └── register/page.tsx
│   │   ├── (dashboard)/            # Route group con sidebar + navbar
│   │   │   ├── layout.tsx          # Layout principal del dashboard
│   │   │   ├── menu_principal/page.tsx
│   │   │   ├── asistencia/page.tsx
│   │   │   ├── estadisticas/page.tsx
│   │   │   ├── ranking/page.tsx
│   │   │   ├── empleados/page.tsx
│   │   │   ├── equipos/page.tsx
│   │   │   ├── comision/page.tsx
│   │   │   ├── noticias/page.tsx
│   │   │   ├── chat/page.tsx
│   │   │   ├── documentos/page.tsx
│   │   │   ├── facturas/page.tsx
│   │   │   ├── honorarios/page.tsx
│   │   │   ├── exportar/page.tsx
│   │   │   ├── justificaciones/page.tsx
│   │   │   ├── formularios/page.tsx
│   │   │   ├── tareas/page.tsx
│   │   │   ├── reporte_diario/page.tsx
│   │   │   └── perfil/page.tsx
│   │   ├── globals.css
│   │   ├── layout.tsx              # Root layout con Providers
│   │   └── page.tsx                # Redirect → /login
│   │
│   ├── features/                   # 🔑 CORE — Lógica por módulo
│   │   ├── auth/
│   │   │   ├── components/         # LoginForm, SignupForm, ThemeToggle
│   │   │   ├── hooks/              # useAuth, useSession
│   │   │   └── services/           # authService.ts
│   │   ├── dashboard/
│   │   │   ├── components/         # AdminDashboard, EmpleadoDashboard, KpiCard, AttendanceChart
│   │   │   ├── hooks/              # useDashboardKpis, useClock
│   │   │   └── services/           # dashboardService.ts
│   │   ├── asistencia/
│   │   │   ├── components/         # ReporteDiario, AsistenciaTable, AttendanceFilters
│   │   │   ├── hooks/              # useAsistencia, useReporteDiario
│   │   │   └── services/           # asistenciaService.ts
│   │   ├── estadisticas/
│   │   │   ├── components/         # EstadisticasCalendar, EstadisticasFilters
│   │   │   ├── hooks/              # useEstadisticas
│   │   │   └── services/           # estadisticasService.ts
│   │   ├── empleados/
│   │   │   ├── components/         # EmpleadosTable, EmpleadoViewModal, EmpleadoFormModal, LibretaModal
│   │   │   ├── hooks/              # useEmpleados, useEmpleadoForm
│   │   │   └── services/           # empleadosService.ts
│   │   ├── equipos/
│   │   │   ├── components/         # EquiposTable, EquipoViewModal, EquipoFormModal
│   │   │   ├── hooks/              # useEquipos
│   │   │   └── services/           # equiposService.ts
│   │   ├── comision/
│   │   │   ├── components/         # ComisionMetrics, VentasTable, VentaFormModal, ConversionTable
│   │   │   ├── hooks/              # useComisiones, useVentas
│   │   │   └── services/           # comisionService.ts
│   │   ├── ranking/
│   │   │   ├── components/         # RankingPodio, RankingTable, RankingFilters
│   │   │   ├── hooks/              # useRanking
│   │   │   └── services/           # rankingService.ts
│   │   ├── noticias/
│   │   │   ├── components/         # NoticiasBanner, NoticiasCard, JokesSection, RankingModal
│   │   │   ├── hooks/              # useNoticias, useJokes
│   │   │   └── services/           # noticiasService.ts
│   │   ├── chat/
│   │   │   ├── components/         # ChatSidebar, ChatMessages, ChatInput, MessageBubble
│   │   │   ├── hooks/              # useChat, useChatMessages
│   │   │   └── services/           # chatService.ts
│   │   ├── documentos/
│   │   │   ├── components/         # DocumentosTable, DocumentoUploadModal
│   │   │   ├── hooks/              # useDocumentos
│   │   │   └── services/           # documentosService.ts
│   │   ├── facturas/
│   │   │   ├── components/         # FacturasTable, FacturaUploadModal
│   │   │   ├── hooks/              # useFacturas
│   │   │   └── services/           # facturasService.ts
│   │   ├── honorarios/
│   │   │   ├── components/         # HonorariosTable, HonorarioUploadModal
│   │   │   ├── hooks/              # useHonorarios
│   │   │   └── services/           # honorariosService.ts
│   │   ├── exportar/
│   │   │   ├── components/         # ExportCard, ExportProgressModal
│   │   │   ├── hooks/              # useExport
│   │   │   └── services/           # exportService.ts
│   │   ├── justificaciones/
│   │   │   ├── components/         # JustificacionesTable, JustificacionViewModal, JustificacionEditModal
│   │   │   ├── hooks/              # useJustificaciones
│   │   │   └── services/           # justificacionesService.ts
│   │   ├── formularios/
│   │   │   ├── components/         # FormulariosCatalogo, CatalogoItem
│   │   │   ├── hooks/              # useFormularios, useCatalogo
│   │   │   └── services/           # formulariosService.ts
│   │   ├── tareas/
│   │   │   ├── components/         # TareasGrid, TareaCard, TareaCompletadaModal
│   │   │   ├── hooks/              # useTareas
│   │   │   └── services/           # tareasService.ts
│   │   └── perfil/
│   │       ├── components/         # UserPerfil, PerfilDatosPersonales, PerfilDatosLaborales
│   │       ├── hooks/              # usePerfil
│   │       └── services/           # perfilService.ts
│   │
│   ├── components/
│   │   ├── shared/                 # Componentes reutilizables globales
│   │   │   ├── sidebarmajo.tsx     # Sidebar colapsable con roles
│   │   │   ├── navbar.tsx          # Barra superior
│   │   │   └── attendanceCalendar.tsx
│   │   └── ui/                     # shadcn/ui (no editar directamente)
│   │
│   ├── types/                      # Interfaces TypeScript globales por entidad
│   │   ├── empleado.types.ts
│   │   ├── asistencia.types.ts
│   │   ├── comision.types.ts
│   │   ├── equipo.types.ts
│   │   ├── documento.types.ts
│   │   ├── noticia.types.ts
│   │   ├── chat.types.ts
│   │   ├── tarea.types.ts
│   │   ├── factura.types.ts
│   │   ├── honorario.types.ts
│   │   ├── justificacion.types.ts
│   │   ├── ranking.types.ts
│   │   ├── catalogo.types.ts
│   │   └── auth.types.ts
│   │
│   ├── mocks/                      # Datos de prueba organizados por entidad
│   │   ├── empleados.mock.ts
│   │   ├── asistencia.mock.ts
│   │   ├── comision.mock.ts
│   │   ├── equipos.mock.ts
│   │   ├── documentos.mock.ts
│   │   ├── noticias.mock.ts
│   │   ├── chat.mock.ts
│   │   ├── tareas.mock.ts
│   │   ├── facturas.mock.ts
│   │   ├── honorarios.mock.ts
│   │   ├── justificaciones.mock.ts
│   │   ├── ranking.mock.ts
│   │   └── catalogo.mock.ts
│   │
│   ├── lib/                        # Utilidades y configuraciones globales
│   │   ├── utils.ts                # cn(), formatDate(), formatCurrency()
│   │   ├── constants.ts            # ROLES, CAMPANIAS, ESTADOS, RUTAS
│   │   ├── api.ts                  # Axios instance con interceptores
│   │   └── socket.ts               # Socket.io client (para chat en tiempo real)
│   │
│   ├── hooks/                      # Hooks globales reutilizables
│   │   ├── use-mobile.ts           # Detección de dispositivo móvil
│   │   ├── use-auth.ts             # Hook de autenticación global
│   │   └── use-clock.ts            # Reloj en tiempo real
│   │
│   └── middleware.ts               # Next.js middleware (guards de ruta)
│
├── public/
│   ├── images/                     # Logo completo, icono, fondo
│   └── icons/
│
├── .env.local                      # Variables de entorno (no subir a git)
├── .env.example                    # Plantilla de variables de entorno
├── components.json                 # Configuración shadcn/ui
├── next.config.ts
├── tailwind.config.ts              # (si se necesita en v4)
├── tsconfig.json
└── package.json
```

> 📌 Ver [`ARCHITECTURE.md`](./ARCHITECTURE.md) para el plan completo de implementación de esta estructura.

---

## ⚙️ Requisitos Previos

Antes de comenzar, asegúrate de tener instalado:

| Herramienta | Versión mínima | Verificar        |
| ----------- | -------------- | ---------------- |
| **Node.js** | `>= 20.x`      | `node --version` |
| **pnpm**    | `>= 9.x`       | `pnpm --version` |
| **Git**     | cualquier      | `git --version`  |

> **Instalar pnpm** (si no lo tienes): `npm install -g pnpm`

---

## 🚀 Instalación y Ejecución

### 1. Clonar el repositorio

```bash
git clone https://github.com/majo-covisian/frontend.git
cd frontend
```

### 2. Instalar dependencias

```bash
pnpm install
```

### 3. Configurar variables de entorno

```bash
cp .env.example .env.local
# Editar .env.local con los valores correctos
```

### 4. Iniciar en modo desarrollo

```bash
pnpm dev
```

La aplicación estará disponible en: **http://localhost:3000**

### 5. Usuarios de prueba

| Email                 | Contraseña  | Rol           |
| --------------------- | ----------- | ------------- |
| `Carlos@gmail.com`    | `.`         | Administrador |
| `super@gmail.com`     | `1`         | Supervisor    |
| `cualquier@email.com` | `cualquier` | Empleado      |

---

## 🔐 Variables de Entorno

Crea un archivo `.env.local` en la raíz del proyecto con las siguientes variables:

```env
# ─── API Backend ───────────────────────────────────────────────
NEXT_PUBLIC_API_BASE_URL=http://localhost:3001/api

# ─── Autenticación (JWT) ───────────────────────────────────────
NEXT_PUBLIC_JWT_SECRET=tu_secreto_jwt_aqui

# ─── Azure Blob Storage ────────────────────────────────────────
NEXT_PUBLIC_AZURE_STORAGE_ACCOUNT=devstoreaccount1
NEXT_PUBLIC_AZURE_CONTAINER_DOCS=documentos
NEXT_PUBLIC_AZURE_CONTAINER_HONORARIOS=honorarios
NEXT_PUBLIC_AZURE_CONTAINER_FACTURAS=facturas
AZURE_STORAGE_CONNECTION_STRING=DefaultEndpointsProtocol=http;AccountName=devstoreaccount1;...

# ─── WebSockets (Chat en tiempo real) ──────────────────────────
NEXT_PUBLIC_SOCKET_URL=http://localhost:3001

# ─── Entorno ───────────────────────────────────────────────────
NODE_ENV=development
```

> ⚠️ **Nunca subas `.env.local` al repositorio.** Solo sube `.env.example` con los nombres de las variables sin valores.

---

## 🔄 Gestión del Estado y Servicios

### Estado actual (fase mock)

```
localStorage  →  userRole (admin | supervisor | employee)
useState      →  estado local de cada módulo (arrays mock)
```

### Estado objetivo (con backend)

```
API REST      →  Axios instance con baseURL + interceptores JWT
WebSockets    →  Socket.io para chat en tiempo real
Contexto      →  AuthContext → usuario autenticado globalmente
```

### Capa de servicios (`src/features/[modulo]/services/`)

Cada módulo tendrá su propio `service.ts` que encapsula las llamadas HTTP:

```typescript
// Ejemplo: src/features/empleados/services/empleadosService.ts
import { api } from "@/lib/api";
import { Empleado, CreateEmpleadoDto } from "@/types/empleado.types";

export const empleadosService = {
  getAll: () => api.get<Empleado[]>("/empleados"),
  getById: (id: number) => api.get<Empleado>(`/empleados/${id}`),
  create: (data: CreateEmpleadoDto) => api.post<Empleado>("/empleados", data),
  update: (id: number, data: Partial<Empleado>) =>
    api.put(`/empleados/${id}`, data),
  delete: (id: number) => api.delete(`/empleados/${id}`),
};
```

### Cliente Axios (`src/lib/api.ts`)

```typescript
import axios from "axios";

export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL,
  headers: { "Content-Type": "application/json" },
});

// Interceptor: adjuntar token JWT
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Interceptor: manejar 401 → redirigir a /login
api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  },
);
```

---

## 📜 Scripts Disponibles

```bash
# Iniciar servidor de desarrollo (con hot reload)
pnpm dev

# Compilar para producción
pnpm build

# Iniciar servidor de producción (requiere build previo)
pnpm start

# Linting del código con ESLint
pnpm lint

# Desarrollo con caché limpia y Turbopack (Windows)
pnpm clean-dev
```

---

## 👤 Roles del Sistema

| Rol                  | Código       | Acceso                                       |
| -------------------- | ------------ | -------------------------------------------- |
| 🔴 **Administrador** | `admin`      | Acceso total a todos los módulos             |
| 🟡 **Supervisor**    | `supervisor` | Gestión de su equipo + reportes propios      |
| 🟢 **Empleado**      | `employee`   | Panel personal + comisiones + comunicaciones |

> Ver la tabla de permisos detallada en [`MODULES.md`](./MODULES.md)

---

## 📦 Módulos del Sistema

| #   | Módulo                 | Ruta                  | Roles             |
| --- | ---------------------- | --------------------- | ----------------- |
| 01  | 🔐 Login / Registro    | `/login`, `/register` | Todos             |
| 02  | 📊 Dashboard Principal | `/menu_principal`     | Admin, Empleado   |
| 03  | 📋 Reporte Diario      | `/asistencia`         | Admin, Supervisor |
| 04  | 🕐 Registro Asistencia | `/reporte_diario`     | Empleado          |
| 05  | 📈 Estadísticas        | `/estadisticas`       | Admin, Supervisor |
| 06  | 🏆 Ranking             | `/ranking`            | Todos             |
| 07  | 👥 Empleados           | `/empleados`          | Admin             |
| 08  | 🏢 Equipos             | `/equipos`            | Admin, Supervisor |
| 09  | 💰 Comisiones          | `/comision`           | Todos             |
| 10  | 📰 Noticias            | `/noticias`           | Todos             |
| 11  | 💬 Chat Interno        | `/chat`               | Todos             |
| 12  | 📁 Documentos          | `/documentos`         | Admin             |
| 13  | 🧾 Honorarios          | `/honorarios`         | Admin             |
| 14  | 🧾 Facturas            | `/facturas`           | Admin             |
| 15  | 📊 Exportar            | `/exportar`           | Admin, Supervisor |
| 16  | 📝 Justificaciones     | `/justificaciones`    | Admin             |
| 17  | ⚙️ Formularios RRHH    | `/formularios`        | Admin             |
| 18  | ✅ Tareas              | `/tareas`             | Admin, Empleado   |
| 19  | 👤 Perfil              | `/perfil`             | Todos             |

> Ver el detalle completo de cada módulo en [`MODULES.md`](./MODULES.md)

---

## 🤝 Contribución

```bash
# 1. Crear rama desde main
git checkout -b feature/nombre-de-la-feature

# 2. Desarrollar siguiendo la arquitectura de features
# Ver: ARCHITECTURE.md

# 3. Commit con convención
git commit -m "feat(empleados): agregar modal de edición con validación"

# 4. Push y Pull Request
git push origin feature/nombre-de-la-feature
```

### Convención de commits

| Prefijo     | Uso                          |
| ----------- | ---------------------------- |
| `feat:`     | Nueva funcionalidad          |
| `fix:`      | Corrección de bugs           |
| `refactor:` | Refactorización de código    |
| `style:`    | Cambios de estilos           |
| `docs:`     | Documentación                |
| `chore:`    | Configuración y herramientas |

---

<div align="center">

**Majo Covisian Group** · Sistema de Gestión Interna · v0.1.0

[![Next.js](https://img.shields.io/badge/Powered_by-Next.js_16-000?logo=nextdotjs)](https://nextjs.org)

</div>
