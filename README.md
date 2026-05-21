
# 🏢 MajoFrontend
### Sistema de Gestión Interna — Majo Covisian Group

![Next.js](https://img.shields.io/badge/Next.js-16.2.3-black?style=for-the-badge&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19.2.4-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)

![Estado](https://img.shields.io/badge/Estado-En_Desarrollo-F59E0B?style=for-the-badge&logo=git&logoColor=white)
![Versión](https://img.shields.io/badge/Versión-0.1.0-0061BD?style=for-the-badge)
![Licencia](https://img.shields.io/badge/Licencia-Privada-DC2626?style=for-the-badge)
![Plataforma](https://img.shields.io/badge/Plataforma-Web-10B981?style=for-the-badge&logo=googlechrome&logoColor=white)

---

*Plataforma web centralizada de gestión de personal, control de asistencia, comisiones, comunicaciones internas y documentación para Majo Covisian Group — empresa del sector Contact Center y Telecomunicaciones.*

</div>

---

## 📋 Tabla de Contenidos

| # | Sección |
|---|---------|
| 1 | [🌐 Contexto del Proyecto](#-1-contexto-del-proyecto) |
| 2 | [⚙️ Stack Tecnológico](#️-2-stack-tecnológico) |
| 3 | [🏗️ Arquitectura del Proyecto](#️-3-arquitectura-del-proyecto) |
| 4 | [🔄 Flujo del Proyecto](#-4-flujo-del-proyecto) |
| 5 | [📦 Análisis de Módulos](#-5-análisis-de-módulos-y-secciones) |
| 6 | [🗄️ Datos y Estado](#️-6-datos-y-estado-de-la-aplicación) |
| 7 | [🧩 Componentes Compartidos](#-7-componentes-compartidos) |
| 8 | [🔭 Observaciones y Próximos Pasos](#-8-observaciones-técnicas-y-próximos-pasos) |

---

## 🌐 1. Contexto del Proyecto

MajoFrontend es la aplicación web interna de **Majo Covisian Group**, diseñada para centralizar la gestión operativa del equipo de trabajo. El sistema unifica en una sola plataforma el control de asistencia, gestión de empleados, comisiones de ventas, comunicaciones internas y documentación administrativa.

> 💡 **Nota:** El frontend está en fase avanzada de desarrollo con datos de demostración (*mock data*) listos para reemplazarse por integraciones reales con un backend API.

### 👥 Roles del Sistema

El sistema implementa **3 niveles de usuario** con accesos diferenciados:

| 🎭 Rol | 📝 Descripción | 🔑 Acceso |
|--------|---------------|-----------|
| ![Admin](https://img.shields.io/badge/ADMIN-0061BD?style=flat-square&logoColor=white) | Control total del sistema. Gestión de empleados, reportes, documentos y configuración. | ✅ Todos los módulos |
| ![Supervisor](https://img.shields.io/badge/SUPERVISOR-7C3AED?style=flat-square&logoColor=white) | Gestión de su equipo, comunicaciones, comisiones y exportación de reportes. | ✅ Principal · Gestión · Documentos (parcial) · Chat |
| ![Empleado](https://img.shields.io/badge/EMPLEADO-10B981?style=flat-square&logoColor=white) | Consulta de noticias, tareas asignadas, comisiones propias y ranking. | ✅ Noticias · Tareas · Comisiones · Ranking · Chat |

### 🏢 Áreas de Negocio Gestionadas

Las campañas y áreas que maneja el sistema son:

- 📡 **Vodafone** — Campaña principal de telecomunicaciones
- 📱 **Slamin** — Segunda campaña activa
- 🌐 **Común** — Área transversal / general

---

## ⚙️ 2. Stack Tecnológico

### 🖥️ Framework Principal

| Tecnología | Versión | Propósito |
|-----------|---------|-----------|
| ![Next.js](https://img.shields.io/badge/Next.js-black?logo=nextdotjs&logoColor=white) | `16.2.3` | Framework React con **App Router**, SSR, routing basado en carpetas y soporte a Server/Client Components |
| ![React](https://img.shields.io/badge/React-61DAFB?logo=react&logoColor=black) | `19.2.4` | Librería UI principal para componentes reactivos y hooks |
| ![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white) | `^5.x` | Tipado estático para mayor seguridad y mantenibilidad del código |

### 🎨 Estilos y Diseño

| Tecnología | Versión | Propósito |
|-----------|---------|-----------|
| ![Tailwind](https://img.shields.io/badge/Tailwind_CSS-06B6D4?logo=tailwindcss&logoColor=white) | `^4.x` | Framework *utility-first* — nueva API CSS nativa sin `tailwind.config.js` |
| ![shadcn](https://img.shields.io/badge/shadcn%2Fui-black?logo=shadcnui&logoColor=white) | `^4.2.0` | 23 componentes UI accesibles y personalizables sobre Radix UI primitives |
| ![Radix](https://img.shields.io/badge/Radix_UI-black?logo=radixui&logoColor=white) | `^1.x` | Primitivos de accesibilidad: Dialog, Dropdown, Popover, Avatar, Separator... |
| `tw-animate-css` | `^1.4.0` | Animaciones CSS declarativas vía Tailwind (`animate-in`, `fade-in`, `slide-in`) |
| `next-themes` | `^0.4.6` | Soporte para temas claro/oscuro con toggle en Navbar y registro |

### 📚 Librerías de Funcionalidad

| Librería | Versión | Uso en el Proyecto |
|---------|---------|-------------------|
| ![Recharts](https://img.shields.io/badge/Recharts-22B5BF?logo=chart.js&logoColor=white) | `^3.8.1` | Gráficos `AreaChart` en Dashboard Admin con 3 series de datos (temprano, tardanza, falta) |
| ![Lucide](https://img.shields.io/badge/Lucide_React-black?logo=lucide&logoColor=white) | `^1.16.0` | Íconos SVG: `Users`, `Trophy`, `Calendar`, `FileText`, `MessageSquare` y más de 30 íconos usados |
| `date-fns` | `^4.1.0` | Formato de fechas en español (`es-PE` y `es-ES`) en formularios y reportes |
| `react-day-picker` | `^9.14.0` | Componente `<Calendar />` interactivo para selección de fechas en formularios |
| `sonner` | `^2.0.7` | Toast notifications elegantes no bloqueantes |
| `clsx` + `tailwind-merge` | `^2.1.1 / ^3.5.0` | Composición condicional de clases CSS (helper `cn()` en `src/lib/utils.ts`) |

### 🛠️ Herramientas de Desarrollo

| Herramienta | Rol |
|------------|-----|
| `eslint` v9 + `eslint-config-next` | Linting y análisis estático del código |
| `babel-plugin-react-compiler` | Optimización de rendimiento en compilación |
| `@tailwindcss/postcss` | Procesamiento CSS con PostCSS |
| `pnpm` | Gestor de paquetes principal (`pnpm-lock.yaml` presente) |
| **Azurite** | Emulador local de Azure Blob Storage y Azure Queue para desarrollo de uploads de archivos |

---

## 🏗️ 3. Arquitectura del Proyecto

### 📁 Estructura de Carpetas

```
MajoFrontend-main/
│
├── 📁 src/
│   ├── 📁 app/
│   │   ├── 📁 (auth)/                   ← Grupo de rutas de autenticación
│   │   │   ├── 📁 login/
│   │   │   │   ├── _components/
│   │   │   │   │   └── login-form.tsx   ← Formulario de inicio de sesión
│   │   │   │   ├── images/
│   │   │   │   │   └── fondoLogin.webp
│   │   │   │   └── page.tsx
│   │   │   └── 📁 register/
│   │   │       ├── _components/
│   │   │       │   ├── ThemeToggle.tsx  ← Toggle claro/oscuro
│   │   │       │   └── signup-form.tsx  ← Formulario extenso de registro (22KB)
│   │   │       └── page.tsx
│   │   │
│   │   ├── 📁 (dashboard)/              ← Grupo de rutas protegidas
│   │   │   ├── layout.tsx               ← Layout: Sidebar + Navbar + Main
│   │   │   ├── menu_principal/          ← Dashboard principal
│   │   │   ├── asistencia/              ← Reporte diario detallado
│   │   │   ├── estadisticas/            ← Historial de asistencia
│   │   │   ├── ranking/                 ← Ranking de empleados
│   │   │   ├── empleados/               ← CRUD de empleados (Admin)
│   │   │   ├── equipos/                 ← Gestión de equipos
│   │   │   ├── noticias/                ← Comunicaciones internas
│   │   │   ├── chat/                    ← Mensajería interna
│   │   │   ├── comision/                ← Ventas y comisiones
│   │   │   ├── tareas/                  ← Tareas asignadas
│   │   │   ├── documentos/              ← Repositorio de documentos
│   │   │   ├── honorarios/              ← Recibos de honorarios
│   │   │   ├── facturas/                ← Facturación de pago
│   │   │   ├── exportar/                ← Exportación a Excel
│   │   │   ├── justificaciones/         ← Gestión de justificaciones
│   │   │   ├── formularios/             ← Formularios RRHH
│   │   │   ├── perfil/                  ← Perfil de usuario
│   │   │   └── reporte_diario/          ← Vista rápida de asistencia
│   │   │
│   │   ├── globals.css                  ← Estilos globales y variables CSS
│   │   ├── layout.tsx                   ← Root layout: Inter font + fondo edificio
│   │   └── page.tsx                     ← Raíz → redirect('/login')
│   │
│   ├── 📁 components/
│   │   ├── 📁 shared/
│   │   │   ├── sidebarmajo.tsx          ← Sidebar principal (15KB, colapso a íconos)
│   │   │   ├── navbar.tsx               ← Barra superior azul #004a99
│   │   │   └── attendanceCalendar.tsx   ← Calendario de asistencia reutilizable
│   │   └── 📁 ui/                       ← 23 componentes shadcn/ui
│   │
│   ├── 📁 data/
│   │   ├── mock.ts                      ← Supervisores + documentos de ejemplo
│   │   └── recibosMock.ts               ← 10 recibos con interfaz TypeScript
│   │
│   ├── 📁 hooks/
│   │   └── use-mobile.ts                ← Detección de dispositivo móvil
│   │
│   ├── 📁 lib/
│   │   ├── utils.ts                     ← Helper cn() para composición de clases
│   │   └── Usuarios.ts                  ← Usuarios de prueba (admin + supervisor)
│   │
│   └── middleware.ts                    ← Middleware Next.js (pendiente implementar)
│
├── 📁 public/
│   ├── images/
│   │   ├── logo-completo.png            ← Logo horizontal completo
│   │   ├── logo-icono.png               ← Isotipo (modo colapsado del sidebar)
│   │   ├── logo.png / logo.webp         ← Versiones alternativas
│   │   ├── edificioFondo.jpeg           ← Fondo del layout raíz
│   │   ├── fondo.jpg                    ← Fondo de página de registro
│   │   └── Hu.webp                      ← Avatar de empleado de ejemplo
│   └── Icons/
│       └── next.svg
│
├── package.json
├── next.config.ts
├── tsconfig.json
├── components.json                      ← Config de shadcn/ui
└── __azurite_db_*.json                  ← BD local de Azurite (Blob + Queue)
```

### 🗺️ Mapa de Rutas

```
/                       →  redirect → /login
│
├── /login              →  Inicio de sesión
├── /register           →  Registro de cuenta
│
└── /[dashboard]/
    ├── /menu_principal    Dashboard principal (KPIs + gráfico)
    ├── /asistencia        Reporte de asistencia en tiempo real
    ├── /estadisticas      Historial de asistencia por empleado
    ├── /ranking           Ranking gamificado de empleados
    ├── /empleados         CRUD completo de empleados (Admin)
    ├── /equipos           Gestión de equipos por supervisor
    ├── /noticias          Comunicaciones internas corporativas
    ├── /chat              Mensajería interna por rol
    ├── /comision          Ventas, comisiones y bonos
    ├── /tareas            Kanban de tareas asignadas
    ├── /documentos        Repositorio de archivos
    ├── /honorarios        Recibos de honorarios
    ├── /facturas          Facturación de pago
    ├── /exportar          Generación de reportes Excel
    ├── /justificaciones   Gestión de justificaciones
    ├── /formularios       Formularios RRHH
    ├── /perfil            Perfil de usuario
    └── /reporte_diario    Vista rápida del día
```

### 🔐 Sistema de Autenticación

> ⚠️ **Estado actual:** Autenticación *client-side* basada en `localStorage`. Sin JWT ni sesión de servidor real.

```typescript
// src/lib/Usuarios.ts — Usuarios de prueba
export const empleadosPrueba = [
  { email: "Carlos@gmail.com",  password: ".", role: "admin" },
  { email: "super@gmail.com",   password: "1", role: "supervisor" },
  // Cualquier otro email/password válido → role: "employee"
]
```

**Flujo de autenticación:**

```
[Usuario ingresa credenciales]
        ↓
¿Coincide con empleadosPrueba[]?
   ├── ✅ SÍ → localStorage.setItem("userRole", user.role)
   └── ❓ NO (pero tiene email+pass) → localStorage.setItem("userRole", "employee")
        ↓
router.push("/menu_principal")
        ↓
[Sidebar + cada page] → localStorage.getItem("userRole") → render por rol
```

### 🏛️ Layout del Dashboard

El layout en `src/app/(dashboard)/layout.tsx` estructura la interfaz en **3 zonas fijas**:

```
┌─────────────────────────────────────────────────────────┐
│  NAVBAR  (h-16, bg #004a99, fixed top)                  │
│  [≡ Toggle] ── [🌙 Theme] [🔔 Bell] [⚙️ Settings] [👤] │
├──────────────┬──────────────────────────────────────────┤
│              │                                          │
│   SIDEBAR    │          MAIN CONTENT                    │
│   14rem      │     (flex-1, overflow-y-auto)            │
│   (colap:    │                                          │
│    4rem)     │     Renderiza children del router        │
│              │                                          │
│  [Logo]      │                                          │
│  [Avatar]    │                                          │
│  ─────────   │                                          │
│  PRINCIPAL ▸ │                                          │
│  GESTIÓN   ▸ │                                          │
│  DOCUMENTOS▸ │                                          │
│  CHAT      ▸ │                                          │
│  ─────────   │                                          │
│  [👤 Perfil] │                                          │
│  [🚪 Logout] │                                          │
└──────────────┴──────────────────────────────────────────┘
```

### 🧱 Patrón de Componentes por Rol

Cada página del dashboard detecta el rol y renderiza el componente correspondiente:

| Módulo | 🔵 Admin | 🟣 Supervisor | 🟢 Empleado |
|--------|---------|--------------|------------|
| Menu Principal | `AdminDashboard` | `AdminDashboard` | `EmpleadoDashboard` |
| Noticias | `AdminNoticias` | `SupervisorNoticias` | `EmpleadoNoticias` |
| Chat | `AdminChat` | `SupervisorChat` | `EmpleadoChat` |
| Comisiones | `AdminComision` | `SupervisorComision` | `EmpleadoComision` |
| Equipos | `AdminEquipos` | `SupervisorEquipos` | ❌ Sin acceso |
| Empleados | `AdminEmpleados` | ❌ Sin acceso | ❌ Sin acceso |
| Formularios | `AdminFormularios` | `AdminFormularios` | ❌ Sin acceso |
| Justificaciones | `AdminJustificaciones` | `AdminJustificaciones` | ❌ Sin acceso |

---

## 🔄 4. Flujo del Proyecto

### 1️⃣ Flujo de Autenticación y Acceso

```
Usuario visita la app
      │
      ▼
/ → redirect → /login
      │
      ▼
┌─────────────────────┐
│  Formulario Login   │
│  Email + Password   │
│  [Recordarme]       │
│  [¿Olvidaste pwd?]  │
│  [Facebook][IG][TT] │
└─────────────────────┘
      │ submit
      ▼
Validar vs empleadosPrueba[]
      │
   ┌──┴──────────────────────────────┐
   │                                 │
admin/supervisor                  employee
   │                                 │
localStorage("admin")        localStorage("employee")
   │                                 │
   └──────────┬──────────────────────┘
              ▼
    router.push("/menu_principal")
              │
              ▼
    Dashboard Layout renderiza:
    Sidebar + Navbar (leen localStorage)
              │
              ▼
    Componente de página según rol
```

### 2️⃣ Comportamiento del Sidebar

```
Estado EXPANDIDO (14rem)                Estado COLAPSADO (4rem)
─────────────────────                  ──────────────────────
┌──────────────────┐                   ┌────┐
│ [Logo Completo]  │                   │[M] │  ← Logo isotipo
│                  │                   │    │
│ [Avatar] Nombre  │                   │[👤]│  ← Solo avatar
│          Rol     │                   │    │
├──────────────────┤                   ├────┤
│ ▼ PRINCIPAL      │  ← Acordeón       │[⊞]│  → Dropdown al hover
│   · Control Asis │                   │    │
│   · Rep. Diario  │                   │[👥]│  → Dropdown al hover
│   · Historial    │                   │    │
│   · Ranking      │                   │[📁]│  → Dropdown al hover
│ ▶ GESTIÓN        │  ← colapsado      │    │
│ ▶ DOCUMENTOS     │                   │[💬]│  → Dropdown al hover
│ ▶ CHAT           │                   └────┘
└──────────────────┘
```

> Solo una sección del acordeón puede estar abierta simultáneamente (`openSection` state)

### 3️⃣ Flujo de Navegación por Módulo

```
Sidebar click en ítem de menú
        │
        ▼
Next.js router → /[ruta]
        │
        ▼
page.tsx: lee localStorage.getItem("userRole")
        │
   ┌────┴─────────────────────┐
admin         supervisor      employee
   │               │              │
AdminComp    SupervisorComp  EmpleadoComp
   │
   ▼
Renderiza datos mock inline
(comentado: "Backend Ready")
```

---

## 📦 5. Análisis de Módulos y Secciones

---

### 🔐 5.1 Módulo de Autenticación

#### 🚪 Login — `/login`

Pantalla de inicio de sesión con diseño de **dos columnas**: imagen de fondo corporativa del edificio a la izquierda y formulario a la derecha.

**Componente principal:** `src/app/(auth)/login/_components/login-form.tsx`

| Elemento | Detalle |
|----------|---------|
| 🖼️ **Logo** | `logo-completo.png` centrado sobre el formulario |
| 📧 **Campo Email** | `type="email"`, `required`, placeholder "Ingrese su usuario" |
| 🔒 **Campo Password** | `type="password"`, `required`, placeholder "Ingrese su contraseña" |
| ☑️ **Recordarme** | Checkbox con `Checkbox` de shadcn (sin funcionalidad implementada aún) |
| 🔗 **¿Olvidaste tu contraseña?** | Link con animación de subrayado hover |
| 🔵 **Botón CTA** | `bg-[#0056b3]` · Animación *ripple effect*: círculo blanco escala en hover |
| 📝 **Registro** | Link a `/register` con subrayado animado hover |
| 📱 **Redes Sociales** | Íconos SVG inline: Facebook `#1877F2`, Instagram `#E4405F`, TikTok |
| © **Copyright** | "© 2021. - 2026 MajoCovisians" |

```typescript
// Lógica de login (login-form.tsx)
const handleLogin = async (e: React.FormEvent) => {
  const user = empleadosPrueba.find(u => u.email === email && u.password === password);

  if (user) {
    localStorage.setItem("userRole", user.role);       // "admin" | "supervisor"
  } else if (email && password) {
    localStorage.setItem("userRole", "employee");       // Cualquier credencial válida
  } else {
    alert("Credenciales inválidas");
  }
  router.push("/menu_principal");
}
```

#### 📋 Registro — `/register`

Formulario completo de onboarding de empleado nuevo con diseño de pantalla dividida.

| Elemento | Detalle |
|----------|---------|
| 🌙 **ThemeToggle** | Toggle claro/oscuro en header superior derecho |
| 🖼️ **Fondo** | `fondo.jpg` en columna izquierda con gradiente oscuro overlay |
| 🖊️ **Formulario** | `signup-form.tsx` (22KB) — campos extendidos de perfil completo |
| 📐 **Clip-path** | SVG `<clipPath id="s-curve">` para separación curva entre columnas |
| 🌓 **Dark mode** | `dark:bg-slate-950`, `dark:brightness-[0.3]` en imagen |

---

### 📊 5.2 Menu Principal — `/menu_principal`

#### 🔵 Vista Admin — `AdminDashboard`

Dashboard de control operativo en tiempo real.

**KPIs principales (4 tarjetas):**

| Métrica | Valor | Tendencia | Color |
|---------|-------|-----------|-------|
| 👥 Empleados Activos | `70` | +2 este mes ↑ | `text-blue-600` |
| ✅ Asistencia Hoy | `94.3%` | +1.2% vs ayer ↑ | `text-emerald-600` |
| ⏰ Tardanzas Hoy | `14` | +3 vs ayer ↓ | `text-amber-600` |
| ❌ Ausentes Hoy | `4` | -1 vs ayer ↑ | `text-rose-600` |

**Gráfico de Asistencia** (Recharts `AreaChart`):

```
Series:  🟢 Temprano (#12b880)  🟡 Tardanza (#f59e0b)  🔴 Falta (#ef4444)
Filtros: [Diario] [Semanal] [Mensual]

Datos Semanal (ejemplo):
  Lun: Temprano 58 | Tardanza 8 | Falta 4
  Mar: Temprano 62 | Tardanza 5 | Falta 3
  Mié: Temprano 54 | Tardanza 12| Falta 4
  Jue: Temprano 60 | Tardanza 7 | Falta 3
  Vie: Temprano 57 | Tardanza 9 | Falta 4
  Sáb: Temprano 44 | Tardanza 3 | Falta 13
  Hoy: Temprano 52 | Tardanza 14| Falta 4
```

**Características adicionales:**
- 🕐 Reloj en tiempo real (actualización cada 1 segundo via `setInterval`)
- 💀 Skeleton loading de 2 segundos al inicializar la página
- 📅 Fecha formateada: `es-PE` (weekday + día + mes + año)

#### 🟢 Vista Empleado — `EmpleadoDashboard`

Dashboard simplificado con tarjetas de acceso rápido:

```
┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐
│ 📰 Noticias │  │ ✅ Tareas   │  │ 💰 Comision │  │ 🏆 Ranking  │
│             │  │             │  │             │  │             │
│  Ver todas  │  │ Mis tareas  │  │ Mis bonos   │  │ Mi posición │
└─────────────┘  └─────────────┘  └─────────────┘  └─────────────┘
```

---

### 📅 5.3 Reporte de Asistencia — `/asistencia`

Control detallado de asistencia del día con datos en tiempo real.

**Tabla de registros:**

| Campo | Tipo | Ejemplo |
|-------|------|---------|
| `id` | string | `"29481"` |
| `nombre` | string | `"Ana Martínez"` |
| `estado` | badge | ![Puntual](https://img.shields.io/badge/Puntual-10B981?style=flat-square) ![Tardanza](https://img.shields.io/badge/Tardanza-F59E0B?style=flat-square) ![Ausente](https://img.shields.io/badge/Ausente-EF4444?style=flat-square) |
| `entrada` | time | `"08:00 AM"` |
| `break` | range | `"10:15 / 10:30"` |
| `almuerzo` | range | `"13:00 / 14:00"` |
| `tiempoBaño` | duration | `"00:15:00"` |
| `salida` | time | `"05:00 PM"` \| `"--:--"` |

**Empleados de ejemplo registrados:**

```
👤 Ana Martínez   → Puntual   | 08:00 AM - 05:00 PM
👤 Roberto Pérez  → Tardanza  | 08:14 AM (sin salida aún)
👤 Lucia Castro   → Ausente   | --:-- (sin registro)
👤 Jorge García   → Puntual   | 07:55 AM - 05:00 PM
👤 Sofia Vega     → Tardanza  | 08:06 AM (sin salida aún)
```

**UI:** Búsqueda por nombre/ID · Reloj en tiempo real · Header con fecha completa

---

### 📈 5.4 Historial de Asistencia — `/estadisticas`

Vista de historial mensual por empleado en formato de **calendario interactivo**.

**Estados visuales del calendario:**

| Estado | Color | Significado |
|--------|-------|-------------|
| ![asistencia](https://img.shields.io/badge/asistencia-10B981?style=flat-square) | Verde | Presente y puntual |
| ![tardanza](https://img.shields.io/badge/tardanza-F59E0B?style=flat-square) | Amber | Llegó tarde |
| ![falta](https://img.shields.io/badge/falta-EF4444?style=flat-square) | Rojo | Ausente sin justificación |
| ![vacaciones](https://img.shields.io/badge/vacaciones-3B82F6?style=flat-square) | Azul | Período de vacaciones |

**Datos de ejemplo del calendario:**
```
Día 2  → 6:48 (asistencia)
Día 8  → FALTA (tardanza)
Día 15 → FALTA (falta)
Día 16 → FALTA (falta) ← hoy
Día 17 → 6:30 | "Familia Mendoza" (asistencia con nota)
```

**Features:** Selector de empleado · Toggle `showStats` para alternar vistas · Filtro por período

---

### 🏆 5.5 Ranking de Empleados — `/ranking`

Sistema de **gamificación** con rankings múltiples y podio visual.

**Ranking de Asistencia — Top 8:**

| Pos | Empleado | Área | % | Barra |
|-----|---------|------|---|-------|
| 🥇 1 | Carlos Ruiz | Ventas | 100% | ████████████ |
| 🥈 2 | Ana Belén | Marketing | 98% | ███████████▉ |
| 🥉 3 | Luis Sosa | IT | 97% | ███████████▋ |
| 4 | Marta Gómez | RH | 95% | ███████████▍ |
| 5 | Jorge Rivas | Logística | 94% | ███████████▎ |
| 6 | Elena Sanz | Ventas | 93% | ███████████ |
| 7 | Pedro Torres | IT | 91% | ██████████▉ |
| 8 | Sofía Méndez | Marketing | 90% | ██████████▊ |

**Ranking de Ventas — Top 2 (visible):**

| Pos | Empleado | Área | Monto |
|-----|---------|------|-------|
| 🥇 1 | Roberto Díaz | Ventas Directas | $12,450 |
| 🥈 2 | Sandra Ruiz | Cuentas Clave | $10,200 |

**Componentes UI:**
- 🏆 Íconos especiales: `Crown` (1°), `Medal` (2°), `Award` (3°), `Flame`, `Sparkles`
- 📊 `Progress` bars con porcentaje relativo al líder
- 🔍 Búsqueda por nombre + Select de categoría (Asistencia / Ventas)
- 💀 Skeleton loading de 2 segundos al inicializar

---

### 👥 5.6 Gestión de Empleados — `/empleados`

Módulo **exclusivo del Administrador** con CRUD completo. Es el componente más grande del proyecto (64KB).

**KPIs del módulo:**

| Métrica | Valor |
|---------|-------|
| 👥 Total empleados | 6 |
| ✅ Activos | 5 |
| ❌ Inactivos | 1 |

**Tabla de empleados (datos iniciales):**

| ID | Nombre | Tipo | Rol | Área | Estado | Horario |
|----|--------|------|-----|------|--------|---------|
| 1 | Keneth | Administrador | Backoffice | Vodafone | ✅ Activo | 9:00 - 19:00 |
| 2 | Luis | Estructura | Asesores | Slamin | ✅ Activo | 8:00 - 17:00 |
| 3 | Leonardo | Empleado | Vendedores | Común | ❌ Inactivo | 9:00 - 18:00 |
| 4 | Edson | Estructura | Soporte Técnico | Vodafone | ✅ Activo | 10:00 - 19:00 |
| 5 | Hector | Administrador | Fidelización | Slamin | ✅ Activo | 7:00 - 16:00 |
| 6 | Rolando | Empleado | Cerrador | Común | ✅ Activo | 11:00 - 20:00 |

**Tipos de empleado:**

```
Administrador    →  Rol de gestión interna
Estructura       →  Personal de campaña/equipo
Empleado         →  Asesor/vendedor de base
```

**Modales y acciones disponibles:**

| Acción | Ícono | Funcionalidad |
|--------|-------|--------------|
| 👁️ Ver detalle | `Eye` | Modal con todos los datos del empleado |
| ✏️ Editar | `Edit` | Mismo modal con datos precargados |
| 📚 Libro asistencia | `BookOpen` | Calendario mensual editable por empleado |
| ➕ Agregar | `Plus` | Formulario completo de nuevo empleado |
| 🗑️ Eliminar | `Trash2` | Confirmación → eliminación del estado |

**Libro de Asistencia (modal especial):**

```
Estados editables por click en el día:
  🟢 presente   → empleado asistió puntualmente
  🟡 tarde      → llegó con tardanza
  🔴 ausente    → no asistió
  🔵 vacaciones → período vacacional
  ⚪ feriado    → día no laborable

Ejemplo de mes (datos mock):
  Días 1-3,5,6,9,11,12 → presente
  Día 4              → tarde
  Día 10             → ausente
  Días 7,8,14,15,21,22,25-29 → feriado
  Días 13,16,17,24   → vacaciones
```

**Formulario de nuevo empleado** incluye toggle especial `isPadreMadre` para registrar si el empleado es padre/madre de familia.

---

### 👤 5.7 Equipos — `/equipos`

Gestión de equipos de trabajo con vistas diferenciadas por rol.

#### 🔵 AdminEquipos (43KB)

Gestión de **todos los equipos** y supervisores. Empleados organizados por supervisor:

```
Supervisor: Keneth (4 empleados)
├── MC-001 | AARON SANCHEZ PINEDA         → Asesor | Vodafone  | [asignar]
├── MC-002 | ANDRE FABRIZZIO LLERENA      → Vendedor| Slamin   | [otro_equipo]
├── MC-003 | ANDREINA RIVADENEYRA         → Cerrador| Común    | [designar]
└── MC-004 | ARIANA HUACCHA MELGAREJO     → Soporte | Vodafone | [asignar]

Supervisor: Luis (4 empleados)
├── MC-005 | CARMEN BARRERA QUINTERO      → Fidelización | Slamin
├── MC-006 | JUAN PÉREZ GARCÍA            → Asesor       | Vodafone
├── MC-007 | MARÍA GONZÁLEZ LÓPEZ         → Vendedor     | Común
└── MC-008 | ROBERTO MENDOZA RÍOS         → Cerrador     | Slamin

Supervisor: Carlos (4 empleados)
├── MC-009 | CARLOS RUIZ ZAFÓN           → Cerrador | Slamin
├── MC-010 | DIANA FLORES VEGA           → Asesor   | Vodafone
├── MC-011 | FERNANDO CASTILLO LUNA      → Vendedor  | Común
└── MC-012 | GABRIELA TORRES MEDINA      → Soporte  | Slamin
```

**Estados de asignación:**

| Estado | Significado |
|--------|-------------|
| `asignar` | Empleado disponible para asignar a equipo |
| `otro_equipo` | Ya pertenece a otro equipo |
| `designar` | Asignado al equipo actual |

#### 🟣 SupervisorEquipos (28KB)

Vista del supervisor de su propio equipo con métricas de rendimiento y comunicaciones internas del equipo.

---

### 📰 5.8 Noticias / Comunicaciones — `/noticias`

Centro de comunicaciones internas corporativas con **tres interfaces por rol**.

#### 🔵 AdminNoticias (23KB)

Panel de gestión con edición completa del contenido publicado.

**Banner Principal (editable):**
```
🎉 "¡Gana la Smart TV de tus sueños!"
   Subtítulo: "Este mes premiamos la excelencia de nuestros mejores talentos."
   Tag: "EVENTO EXCLUSIVO"
   Imagen: foto_sorteo.jpg (editable via upload local)
```

**Tarjetas de noticias (editables, 2 base + agregar más):**

| ID | Título | Tag | Color | Extra |
|----|--------|-----|-------|-------|
| 1 | Taller de Liderazgo 2024 | Empoderamiento | `#0089bd` | 45 Inscritos |
| 2 | Protocolos Lima Segura | Alerta Prevención | `#ef4444` | Revisar Mapa |

**Sección de chistes/humor de equipo:**
```typescript
// Chiste de ejemplo en el feed
{
  author: "Juan Beltrán",
  text: "¿Por qué los programadores prefieren el modo oscuro? La luz atrae bugs 🪳",
  likes: 45, dislikes: 2
}
```

**Funcionalidades admin:**
- ✏️ `Editar Panel` — Modal para editar banner principal e imágenes
- 📋 `Ver Bases` — Modal con bases del evento/concurso
- 🏆 `Ranking` — Modal con top 20 colaboradores (ventas vs eficiencia)
- ➕ `Agregar tarjeta` — Nueva card de noticia
- 🗑️ `Eliminar tarjeta` — Remove de la lista
- 📤 Upload de imágenes local con `FileReader` → base64

#### 🟣 SupervisorNoticias (21KB)

Lectura y publicación de comunicados para su equipo. Vista de boletines y anuncios corporativos.

#### 🟢 EmpleadoNoticias (17KB)

Vista de **solo lectura**. Visualización de comunicados, noticias y eventos publicados.

---

### 💬 5.9 Chat Interno — `/chat`

Sistema de mensajería interna con interfaces adaptadas por rol.

| Vista | Funcionalidad | Tamaño |
|-------|--------------|--------|
| 🔵 `AdminChat` | Todos los canales de conversación, gestión de grupos | 13KB |
| 🟣 `SupervisorChat` | Chat con equipo y con administración | 8.2KB |
| 🟢 `EmpleadoChat` | Chat directo con supervisor y compañeros | 8.2KB |

**Mock data de conversaciones** en `src/app/(dashboard)/chat/data/mock.ts` con mensajes de ejemplo estructurados.

---

### 💰 5.10 Comisiones y Bonos — `/comision`

Módulo de gestión de ventas con **tres vistas de rol**.

#### 🟣 SupervisorComision (25KB) — La más completa

**KPIs del equipo:**

| Métrica | Valor | Tendencia |
|---------|-------|-----------|
| 🛒 Ventas totales | `150` | +12% ↑ |
| ✍️ Ventas firmadas | `85` | +5% ↑ |
| ✅ Cierres completos | `60` | +8% ↑ |
| ❌ Canceladas | `20` | Optimal |

**Tabla de asesores:**

| ID | Asesor | Campaña | Estado | Fecha |
|----|--------|---------|--------|-------|
| 1 | Jaime Morán | Salmming | Activa | 24/05/2024 |
| 2 | Elena Gómez | Subida | Activa | 23/05/2024 |
| 3 | Carlos Ruiz | Subida | Activa | 23/05/2024 |

**Tabla de conversiones (CRUD completo):**

| DNI | Nombre | Campaña | Estado | Fecha |
|-----|--------|---------|--------|-------|
| 72345678A | Carlos Ruiz | Salmming | ![CIERRE](https://img.shields.io/badge/CIERRE_COMPLETO-10B981?style=flat-square) | 24/05/2024 |
| 81223344B | Elena Gómez | Subida | ![FIRMADO](https://img.shields.io/badge/FIRMADO-3B82F6?style=flat-square) | 23/05/2024 |

**Campos del formulario de conversión:**
- `DNI`, `Nombre`, `Campaña`, `Operador Donante`, `Operador Contrata`
- `Estado`: FIRMADO · CIERRE COMPLETO · Activa · Cancelada

**Estados de venta:**

| Estado | Badge |
|--------|-------|
| CIERRE COMPLETO | ![](https://img.shields.io/badge/CIERRE_COMPLETO-10B981?style=flat-square) |
| FIRMADO | ![](https://img.shields.io/badge/FIRMADO-3B82F6?style=flat-square) |
| Activa | ![](https://img.shields.io/badge/Activa-6B7280?style=flat-square) |
| Cancelada | ![](https://img.shields.io/badge/Cancelada-EF4444?style=flat-square) |

#### 🔵 AdminComision (7KB)
Vista agregada de todos los equipos y supervisores con métricas globales.

#### 🟢 EmpleadoComision (16.5KB)
Vista personal del empleado: sus propias comisiones, bonos e historial de ventas.

---

### ✅ 5.11 Gestión de Tareas — `/tareas`

Sistema Kanban/lista de tareas asignadas.

**Tareas de ejemplo (mock):**

| # | Empleado | Descripción | Período | Estado |
|---|---------|-------------|---------|--------|
| 1 | JOSÉ CARLOS MARIÁTEGUI | Terminar Registros | 2025-04-01 / 2025-12-31 | ![Pendiente](https://img.shields.io/badge/Pendiente-F59E0B?style=flat-square) |
| 2 | JOSÉ CARLOS MARIÁTEGUI | Averiguar si Keneth dará una play | 2025-04-01 / 2025-12-31 | ![Pendiente](https://img.shields.io/badge/Pendiente-F59E0B?style=flat-square) |
| 3 | JOSÉ CARLOS MARIÁTEGUI | Registra los nuevos usuarios | 2025-04-01 / 2025-12-31 | ![Pendiente](https://img.shields.io/badge/Pendiente-F59E0B?style=flat-square) |

**Acciones por tarjeta:** `CheckCircle2` Completar · `Trash2` Eliminar

**Modal crear tarea:** Disponible via Dialog trigger para asignación de nuevas tareas (campos: empleado, descripción, fecha inicio/fin, estado).

> ⚠️ Los archivos `adminTareas.tsx` y `supervisorTareas.tsx` están **vacíos** (0 bytes). Módulo pendiente de completar.

---

### 📁 5.12 Documentos y Archivos — `/documentos`

Repositorio central de documentos organizados por supervisor y área.

**Documentos base (mock):**

| ID | Nombre | Supervisor | Área | Fecha | Mes |
|----|--------|-----------|------|-------|-----|
| 1 | I.E. Análisis de Requisitos | Luis Ramirez | Sistemas | 2026-04-20 | abril_2026 |
| 2 | Control de Asistencia | Rommy Diaz | RRHH | 2026-02-12 | febrero_2026 |
| 3 | Feedback de Calidad | Luis Ramirez | Calidad | 2026-01-05 | enero_2026 |
| 4 | Planificación de Ventas | Miguel Blanco | Ventas | 2026-03-10 | marzo_2026 |

**Supervisores registrados:**

| ID | Nombre Completo |
|----|----------------|
| `luis` | LUIS EDUARDO RAMIREZ RIVADENEYRA |
| `rommy` | ROMMY DIAZ BEJAR DIAZ BEJAR |
| `miguel` | MIGUEL EDUARDO BLANCO BRACHO |

**Filtros:** Por supervisor · Por mes (formato `YYYY_mes`)

**Acciones:** 👁️ Ver · ⬇️ Descargar · 🗑️ Eliminar · 📤 Subir archivo

---

### 🧾 5.13 Recibos de Honorarios — `/honorarios`

Gestión del estado de recibos de honorarios de empleados en planilla.

**Estados disponibles:**

| Estado | Badge |
|--------|-------|
| Subido | ![](https://img.shields.io/badge/Subido-10B981?style=flat-square) |
| En Proceso | ![](https://img.shields.io/badge/En_Proceso-F59E0B?style=flat-square) |
| No subido | ![](https://img.shields.io/badge/No_subido-EF4444?style=flat-square) |

**Empleados registrados (10 total):**

| # | Nombre | Estado | Fecha |
|---|--------|--------|-------|
| 1 | AARON SANCHEZ PINEDA | Subido | 19/03/24 |
| 2 | ANDRE FABRIZZIO LLERENA DELGADO | En Proceso | 14/04/24 |
| 3 | ANDREINA ALESSANDRA RIVADENEYRA QUISPE | No subido | --- |
| 4 | ARIANA VALENTINA HUACCHA MELGAREJO | No subido | --- |
| 5 | CARMEN LILIANA BARRERA QUINTERO | En Proceso | 20/03/24 |
| 6 | DANIELLA KARYME CHUQUIVIGUEL SAMAME | En Proceso | 20/03/24 |
| 7 | DOURELYS DEL VALLE NUÑEZ | En Proceso | 20/03/24 |
| 8 | EMILI MAGDI VASQUEZ PEÑA | En Proceso | 20/03/24 |
| 9 | ENRIQUE CORONADO ROJAS | En Proceso | 20/03/24 |
| 10 | LUIS EDUARDO RAMIREZ RIVADENEYRA | Subido | 15/03/24 |

**Filtros:** Por empleado · Por mes | **Acciones:** Ver · Editar · Eliminar · 📤 Subir PDF

---

### 🧾 5.14 Facturación de Pago — `/facturas`

Módulo para empleados que emiten facturas o comprobantes de pago a la empresa.

**Interfaz TypeScript:**
```typescript
interface Factura {
  id: number;
  empleado: string;
  ruc: string;
  monto: number;
  estado: string;    // "Pagado" | "Pendiente"
  fecha: string;
  fileUrl: string | null;
}
```

**Datos de ejemplo:**

| ID | Empleado | RUC | Monto | Estado | Fecha |
|----|---------|-----|-------|--------|-------|
| 1 | JUAN CARLOS RIVA | 10456789123 | S/ 2,500.00 | ![Pagado](https://img.shields.io/badge/Pagado-10B981?style=flat-square) | 01/05/24 |
| 2 | MARIA ELENA CASTRO | 10789456123 | S/ 1,800.00 | ![Pendiente](https://img.shields.io/badge/Pendiente-F59E0B?style=flat-square) | 03/05/24 |
| 3 | RICARDO PALMA SOTO | 10234567890 | S/ 3,200.00 | ![Pagado](https://img.shields.io/badge/Pagado-10B981?style=flat-square) | 05/05/24 |

**Acciones:** 👁️ Ver · ✏️ Editar · 🗑️ Eliminar · 📤 Subir comprobante

---

### 📊 5.15 Exportar Reportes — `/exportar`

Módulo de generación y descarga de reportes en Excel.

**Tipos de reporte disponibles:**

| Reporte | Ícono |
|---------|-------|
| Asistencia mensual | `FileSpreadsheet` |
| Comisiones del período | `FileText` |
| Reporte de empleados | `FileSpreadsheet` |

**Flujo de exportación:**
```
[Click en "Descargar Excel"]
        ↓
setIsExporting(true)
        ↓
Barra de progreso animada: 0% → 100%
(simulación de 2 segundos por segmento)
        ↓
Dialog de confirmación con estado del proceso
        ↓
[Descarga del archivo]
```

**UI:** `Progress` bar · `Dialog` de confirmación · Reloj en tiempo real en header

---

### 📝 5.16 Justificaciones — `/justificaciones`

Gestión de justificaciones de inasistencia o tardanzas. Disponible para **Admin y Supervisor**.

`AdminJustificaciones.tsx` (17.8KB) incluye:
- CRUD completo de justificaciones
- Estados: Pendiente · Aprobado · Rechazado
- Filtros por tipo de justificación y por estado
- Visualización del empleado, fecha, motivo y documento de respaldo

---

### 📋 5.17 Formularios RRHH — `/formularios`

Módulo de formularios de recursos humanos para **Admin y Supervisor**.

`AdminFormularios.tsx` (12.5KB) gestiona:
- Plantillas de formularios internos (encuestas, formularios de onboarding, etc.)
- Estados de completado por empleado
- Asignación de formularios a empleados específicos

---

### 👤 5.18 Mi Perfil — `/perfil`

Vista de perfil accesible para **todos los roles**.

`userPerfil.tsx` (9.7KB) muestra:
- Datos personales del empleado
- Horario laboral asignado
- Área y campaña de trabajo
- Historial de asistencia resumido
- Configuración de cuenta

Recibe `role` como prop para ajustar la información mostrada según nivel de acceso.

---

### 📋 5.19 Reporte Diario — `/reporte_diario`

Vista simplificada del reporte de asistencia del día en curso. Misma estructura de tabla que `/asistencia` pero optimizada para **consulta rápida sin historial**. Comparte la misma data mock de 5 empleados.

---

## 🗄️ 6. Datos y Estado de la Aplicación

### 📦 Fuentes de Datos

> ⚠️ **Todos los datos son mock** (sin backend real). Los comentarios `// DATA DE EJEMPLO (Backend Ready)` marcan los puntos de futura integración.

| Archivo | Contenido | Tipo |
|---------|-----------|------|
| `src/lib/Usuarios.ts` | 2 usuarios de prueba (admin + supervisor) | Array estático |
| `src/data/mock.ts` | 3 supervisores + 4 documentos | Array exportado |
| `src/data/recibosMock.ts` | 10 recibos con interfaz TS tipada | Array exportado |
| `chat/data/mock.ts` | Conversaciones y mensajes de ejemplo | Array exportado |
| **Inline en componentes** | KPIs, empleados, ventas, asistencia... | Constantes locales |

### 🔄 Gestión de Estado

El estado se gestiona **exclusivamente con React Hooks nativos**:

```typescript
// Patrón estándar en cada página
const [userRole, setUserRole] = useState<string | null>(null);
const [currentTime, setCurrentTime] = useState(new Date());
const [isLoading, setIsLoading] = useState(true);

useEffect(() => {
  // Leer rol de usuario
  setUserRole(localStorage.getItem("userRole"));

  // Reloj en tiempo real
  const clock = setInterval(() => setCurrentTime(new Date()), 1000);
  return () => clearInterval(clock);  // cleanup
}, []);
```

**No se usa:** Context API · Redux · Zustand · React Query · ninguna librería de estado global.

### 🔮 Integración con Backend (Puntos de Conexión)

Los puntos preparados para conectar con una API real:

```
📍 Autenticación    → POST /api/auth/login
📍 Empleados        → GET/POST/PUT/DELETE /api/empleados
📍 Asistencia       → GET /api/asistencia?fecha=YYYY-MM-DD
📍 Comisiones       → GET/POST /api/comisiones
📍 Documentos       → GET/POST/DELETE /api/documentos (+ Azure Blob Storage)
📍 Honorarios       → GET/PUT /api/honorarios (+ upload PDF a Azurite)
📍 Facturas         → GET/POST /api/facturas (+ upload a Azurite)
📍 Exportar Excel   → GET /api/reportes/export?tipo=asistencia&mes=YYYY-MM
📍 Chat             → WebSocket o polling /api/chat/mensajes
```

---

## 🧩 7. Componentes Compartidos

### 🗂️ SidebarMajo — `src/components/shared/sidebarmajo.tsx` (15KB)

El componente de navegación más complejo del proyecto.

**Secciones dinámicas por rol:**

```
PRINCIPAL (todos los roles, contenido varía)
├── Admin:      Control de Asistencia · Reporte Diario · Historial · Ranking
├── Supervisor: Control de Asistencia · Comunicaciones · Reporte Diario · Historial · Ranking
└── Empleado:   Comunicaciones · Gestión de Tareas · Ranking · Comisiones y Bonos

GESTIÓN (solo Admin y Supervisor, contenido varía)
├── Admin:      Empleados · Equipos · Justificaciones · Tareas · Formularios RRHH
└── Supervisor: Empleados · Equipos · Comisiones y Bonos · Formularios RRHH

DOCUMENTOS (solo Admin y Supervisor, contenido varía)
├── Admin:      Exportar · Documentos · Recibos de Honorarios · Facturación
└── Supervisor: Exportar

CHAT (todos los roles)
└── Chat Interno
```

**Subcomponente `NavCollapsible`:** Maneja la dualidad expandido/colapsado con `Collapsible` (acordeón) en modo expandido y `DropdownMenu` en modo colapsado.

### 🔷 Navbar — `src/components/shared/navbar.tsx`

Barra superior con `background: #004a99` y los siguientes controles:

| Control | Funcionalidad |
|---------|--------------|
| `SidebarTrigger` | Colapsa/expande el sidebar |
| 🌙 Theme Toggle | Switch animado Sol/Luna (UI solo, sin implementación real de tema) |
| 🔔 Bell | Link directo a `/noticias` con punto rojo animado `animate-pulse` |
| ⚙️ Settings | Botón sin funcionalidad implementada |
| 👤 Avatar | Muestra nombre y rol del usuario hardcodeado como "Keneth David" / "Administrador" |

**Responsive:** El ancho del navbar se ajusta dinámicamente al estado del sidebar:
```css
isCollapsed → w: calc(100% - var(--sidebar-width-icon))  /* 4rem */
isExpanded  → w: calc(100% - var(--sidebar-width))        /* 14rem */
```

### 📅 AttendanceCalendar — `src/components/shared/attendanceCalendar.tsx` (3.7KB)

Componente de calendario de asistencia reutilizable usado dentro del módulo de empleados para mostrar el historial mensual en formato de grilla con estados visuales de color.

### 🎨 Componentes UI (shadcn/ui)

Los 23 componentes instalados y su uso principal:

| Componente | Uso Principal |
|-----------|--------------|
| `Avatar` | Fotos de empleados con `AvatarFallback` de iniciales |
| `Badge` | Estados visuales: activo, inactivo, puntual, tardanza, ausente, firmado |
| `Button` | Acciones primarias y secundarias con variantes |
| `Calendar` | Selector de fechas en formularios de empleados |
| `Card` | KPIs, secciones de información, contenedores |
| `Chart` | Wrapper de Recharts con tooltip y leyenda customizados |
| `Checkbox` | "Recordarme" en login, filtros en tablas |
| `Collapsible` | Acordeón del sidebar en modo expandido |
| `Dialog` | Modales de creación, edición y visualización |
| `DropdownMenu` | Navegación del sidebar en modo colapsado |
| `Field` | Agrupación de campos del formulario de login |
| `Input` | Campos de texto en todos los formularios |
| `Label` | Etiquetas accesibles para inputs |
| `Popover` | Selector de fecha flotante |
| `Progress` | Barras de ranking y progreso de exportación |
| `ScrollArea` | Áreas con scroll customizado |
| `Select` | Filtros: período, estado, área, mes, empleado |
| `Separator` | Divisores visuales en sidebar y secciones |
| `Sheet` | Panel lateral emergente |
| `Sidebar` | Componente base complejo de navegación |
| `Skeleton` | Estado de carga animado (dashboard y ranking) |
| `Sonner` | Toast notifications |
| `Switch` | Toggle para opciones binarias |
| `Table` | Listados de empleados, asistencia, facturas, documentos |
| `Tabs` | Pestañas en estadísticas y filtros |
| `Textarea` | Campos de texto largo en formularios |
| `Tooltip` | Info adicional en hover sobre íconos |

---

## 🔭 8. Observaciones Técnicas y Próximos Pasos

### 📊 Estado Actual del Proyecto

| Área | Estado | Observación |
|------|--------|-------------|
| 🎨 UI / Diseño | ![Completo](https://img.shields.io/badge/✅_Completo-10B981?style=flat-square) | Diseño moderno, responsive, con animaciones `animate-in` |
| 🎭 Sistema de Roles | ![Completo](https://img.shields.io/badge/✅_Completo-10B981?style=flat-square) | 3 roles bien diferenciados en todos los módulos |
| 🧩 Componentes UI | ![Completo](https://img.shields.io/badge/✅_Completo-10B981?style=flat-square) | shadcn/ui instalado y customizado consistentemente |
| 📊 Mock Data | ![Mock](https://img.shields.io/badge/⚠️_Mock-F59E0B?style=flat-square) | Todos los datos en memoria, sin API real |
| 🔐 Autenticación | ![Básica](https://img.shields.io/badge/⚠️_Básica-F59E0B?style=flat-square) | `localStorage` sin JWT, sin sesión de servidor |
| 🛡️ Protección de Rutas | ![Pendiente](https://img.shields.io/badge/❌_Pendiente-EF4444?style=flat-square) | `middleware.ts` vacío — rutas accesibles sin autenticar |
| ✅ Tareas (admin/sup) | ![Pendiente](https://img.shields.io/badge/❌_Pendiente-EF4444?style=flat-square) | `adminTareas.tsx` y `supervisorTareas.tsx` vacíos (0 bytes) |
| ☁️ Azure Integration | ![Local](https://img.shields.io/badge/⚠️_Local-F59E0B?style=flat-square) | Azurite configurado localmente, sin conexión cloud real |
| 🌙 Dark Mode | ![Parcial](https://img.shields.io/badge/⚠️_Parcial-F59E0B?style=flat-square) | Toggle en navbar sin implementación real en toda la app |

### 🚀 Próximos Pasos Recomendados

**🔴 Alta Prioridad:**
1. **Implementar autenticación real** — NextAuth.js con JWT o sesiones de servidor. Reemplazar el sistema de `localStorage`.
2. **Completar `middleware.ts`** — Proteger rutas según rol. Redirigir a `/login` si no hay sesión.
3. **Conectar API real** — Reemplazar mock data con llamadas a endpoints REST o GraphQL.

**🟡 Media Prioridad:**
4. **Estado global de usuario** — Implementar Context API o Zustand para compartir datos de sesión sin leer localStorage en cada componente.
5. **Variables de entorno** — Crear `.env.local` con `NEXT_PUBLIC_API_URL` y credenciales de Azure.
6. **Completar módulo de Tareas** — Desarrollar `adminTareas.tsx` y `supervisorTareas.tsx` (actualmente vacíos).

**🟢 Baja Prioridad:**
7. **Exportación real a Excel** — Usar librería `xlsx` o llamada a API backend.
8. **Azure Blob Storage real** — Conectar upload de archivos (facturas, honorarios, documentos) con Azure en la nube.
9. **Dark Mode completo** — Extender el sistema de temas a todos los módulos del dashboard.
10. **Navbar dinámico** — Leer nombre y rol del usuario real desde la sesión en lugar de hardcodeado "Keneth David".

---



---

**MajoFrontend** · Documentación Técnica v1.0

![Next.js](https://img.shields.io/badge/Next.js-16.2.3-black?style=flat-square&logo=nextdotjs)
![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)

*Generado mediante análisis de código fuente — Mayo 2026*

