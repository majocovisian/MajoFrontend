# 📦 MODULES.md — Detalle Técnico por Módulo

> **Majo Covisian Group — Frontend v0.1.0**
> Documentación exhaustiva de cada módulo: flujo, componentes, datos, estados y lógica.

[![Módulos](https://img.shields.io/badge/Módulos-20-0061bd?style=flat-square)](.)
[![Roles](https://img.shields.io/badge/Roles-3-10b981?style=flat-square)](.)
[![Estado](https://img.shields.io/badge/Coverage-~80%25-f59e0b?style=flat-square)](.)

---

## Índice de Módulos

| #                                          | Módulo                 | Ruta                 | Roles             | Estado |
| ------------------------------------------ | ---------------------- | -------------------- | ----------------- | ------ |
| [00](#00--layout-del-dashboard)            | 🧭 Layout Dashboard    | `(dashboard)`        | Todos             | ✅     |
| [01](#01--autenticación---login--registro) | 🔐 Autenticación       | `/login` `/register` | Todos             | ✅     |
| [02](#02--dashboard-principal)             | 📊 Dashboard Principal | `/menu_principal`    | Admin, Empleado   | ✅     |
| [03](#03--reporte-diario-adminsupervisor)  | 📋 Reporte Diario      | `/asistencia`        | Admin, Supervisor | ✅     |
| [04](#04--registro-de-asistencia-empleado) | 🕐 Registro Asistencia | `/reporte_diario`    | Empleado          | ⚠️     |
| [05](#05--estadísticas--historial)         | 📈 Estadísticas        | `/estadisticas`      | Admin, Supervisor | ✅     |
| [06](#06--ranking-de-empleados)            | 🏆 Ranking             | `/ranking`           | Todos             | ✅     |
| [07](#07--gestión-de-empleados)            | 👥 Empleados           | `/empleados`         | Admin             | ✅     |
| [08](#08--gestión-de-equipos)              | 🏢 Equipos             | `/equipos`           | Admin, Supervisor | ✅     |
| [09](#09--comisiones-y-bonos)              | 💰 Comisiones          | `/comision`          | Todos             | ✅     |
| [10](#10--noticias--comunicaciones)        | 📰 Noticias            | `/noticias`          | Todos             | ✅     |
| [11](#11--chat-interno)                    | 💬 Chat                | `/chat`              | Todos             | ✅     |
| [12](#12--documentos-y-archivos)           | 📁 Documentos          | `/documentos`        | Admin             | ✅     |
| [13](#13--recibos-de-honorarios)           | 🧾 Honorarios          | `/honorarios`        | Admin             | ✅     |
| [14](#14--facturación-de-pago)             | 🧾 Facturas            | `/facturas`          | Admin             | ✅     |
| [15](#15--exportar-reportes)               | 📊 Exportar            | `/exportar`          | Admin, Supervisor | ✅     |
| [16](#16--justificaciones)                 | 📝 Justificaciones     | `/justificaciones`   | Admin             | ✅     |
| [17](#17--formularios-rrhh--catálogos)     | ⚙️ Formularios         | `/formularios`       | Admin             | ✅     |
| [18](#18--gestión-de-tareas)               | ✅ Tareas              | `/tareas`            | Admin, Empleado   | ⚠️     |
| [19](#19--perfil-corporativo)              | 👤 Perfil              | `/perfil`            | Todos             | ✅     |

> **⚠️** = Funcionalidad básica implementada, pendiente completar.

---

## 00 · Layout del Dashboard

### 🗺 Flujo

```
app/(dashboard)/layout.tsx
    ↓
<DashboardLayoutShell>
    ├── SidebarProvider + TooltipProvider
    ├── <DashboardSidebar />  → navegación por rol y ruta activa
    ├── <DashboardNavbar />   → trigger, búsqueda visual, tema, notificaciones, perfil
    └── <main>{children}</main>
```

### 📂 Archivos actuales

```
features/layout/
├── components/
│   ├── DashboardLayoutShell.tsx
│   ├── DashboardNavbar.tsx
│   ├── DashboardNotificationsPopover.tsx
│   ├── DashboardSidebar.tsx
│   ├── DashboardSidebarAccount.tsx
│   ├── DashboardSidebarBrand.tsx
│   ├── DashboardSidebarNav.tsx
│   └── DashboardSidebarProfile.tsx
├── constants/
│   └── layout.constants.ts
├── hooks/
│   ├── useLayoutNavigation.ts
│   └── useLayoutSession.ts
└── types/
    └── layout.types.ts

types/
└── notificacion.types.ts

mocks/
└── notificaciones.mock.ts
```

### 🔐 Roles y navegación

La navegación se define en `layout.constants.ts` con secciones, iconos, rutas y roles permitidos. `useLayoutNavigation()` filtra esas secciones según `userRole` y resalta la ruta activa con `usePathname()`.

### ✨ UI Notable

- Sidebar colapsable con logo optimizado mediante `next/image`.
- Menús por sección en modo expandido y dropdowns con tooltip en modo colapsado.
- Navbar responsive con barra corporativa compacta, control de tema, acceso directo a noticias, campana con popover de notificaciones y perfil compacto.
- Popover de notificaciones con datos mock tipados, estados leido/no leido y enlaces por alerta.
- La app importa estos componentes directamente desde `features/layout`; los wrappers antiguos en `components/shared` fueron eliminados.

---

## 01 · Autenticación — Login / Registro

### 🗺 Flujo

```
Usuario visita /login
    ↓
Ingresa email + contraseña
    ↓
handleLogin() busca en empleadosPrueba[]
    ├── Match admin/supervisor → localStorage.setItem('userRole', role)
    ├── Email+pass cualquier → localStorage.setItem('userRole', 'employee')
    └── Vacíos → alert("Credenciales inválidas")
    ↓
router.push('/menu_principal')
```

### 📂 Archivos actuales

```
app/(auth)/login/
├── page.tsx                  # Layout split: imagen izquierda + form derecha
└── _components/
    └── login-form.tsx        # Formulario completo

app/(auth)/register/
├── page.tsx                  # Layout con ThemeToggle
└── _components/
    ├── signup-form.tsx       # Formulario extenso multi-sección
    └── ThemeToggle.tsx       # Toggle dark/light mode
```

### 📂 Archivos propuestos (feature-based)

```
features/auth/
├── components/
│   ├── LoginForm.tsx
│   ├── SignupForm.tsx
│   └── ThemeToggle.tsx
├── hooks/
│   ├── useAuth.ts            # login(), logout(), getRole()
│   └── useSession.ts         # leer/guardar sesión del navegador
└── services/
    └── authService.ts        # POST /auth/login, POST /auth/register
```

### 🔢 Campos del formulario de Login

| Campo      | Tipo                | Validación               |
| ---------- | ------------------- | ------------------------ |
| `email`    | `string` (email)    | Requerido, formato email |
| `password` | `string` (password) | Requerido                |
| `remember` | `boolean`           | Opcional                 |

### 🔢 Campos del formulario de Registro (multi-sección)

**01 — Relación Laboral**

- `relacion`: `regular | practicante`

**02 — Datos Personales**

- `nombres`, `apellidos`, `dni`, `fechaNacimiento`, `genero`
- `tieneHijos` (boolean) → si `true`: array de hijos `[{nombre, edad}]`
- `paisSeleccionado` → `departamento`

**03 — Datos de Contacto**

- `email`, `telefono`, `direccion`, `referencia`

**04 — Datos Laborales**

- `cargo`, `area`, `campania`, `horario`, `fechaIngreso`

**05 — Datos Bancarios**

- `banco`, `tipoCuenta`, `numeroCuenta`, `cci`

**06 — Seguridad**

- `password`, `confirmarPassword`

### 🎨 UI Notable

- Pantalla de login: **imagen de fondo corporativa** (`fondoLogin.webp`) a la izquierda, formulario a la derecha
- Botón de login: animación **ripple** hover (blanco que escala)
- Links a redes sociales: Facebook, Instagram, TikTok
- Registro: selector de tipo de relación laboral con **radio cards** animadas
- Sección hijos: componente dinámico que agrega/elimina filas

### ⏳ Pendiente

- [ ] Guardar JWT en cookie httpOnly (reemplazar localStorage)
- [ ] Validación de formulario con zod + react-hook-form
- [ ] Pantalla de recuperación de contraseña
- [ ] Verificación de email

---

## 02 · Dashboard Principal

### 🗺 Flujo

```
/menu_principal
    ↓
page.tsx lee userRole de localStorage
    ├── 'admin'    → <AdminDashboard />
    └── 'employee' → <EmpleadoDashboard />
```

### 📊 Vista Admin — AdminDashboard

#### Componentes

| Componente         | Función                                                       |
| ------------------ | ------------------------------------------------------------- |
| `KpiCard` ×4       | Métricas del día (activos, asistencia %, tardanzas, ausentes) |
| `AttendanceChart`  | Gráfico de área con Recharts                                  |
| Tabla de presentes | Lista rápida de asistentes                                    |
| Sección de alertas | Tardanzas y ausencias destacadas                              |

#### KPIs del día

| Métrica           | Valor mock | Icono       | Color              |
| ----------------- | ---------- | ----------- | ------------------ |
| Empleados Activos | 70         | `Users`     | `text-blue-600`    |
| Asistencia Hoy    | 94.3%      | `UserCheck` | `text-emerald-600` |
| Tardanzas Hoy     | 14         | `Clock`     | `text-amber-600`   |
| Ausentes Hoy      | 4          | `UserMinus` | `text-rose-600`    |

#### AttendanceChart

```
Selector de período: [ Diario | Semanal | Mensual ]

Series:
  ● temprano  →  color: #12b880  (verde)
  ● tardanza  →  color: #f59e0b  (ámbar)
  ● falta     →  color: #ef4444  (rojo)

Diario:   horas del día (06:00 - 12:00)
Semanal:  Lun / Mar / Mié / Jue / Vie / Sáb / Hoy
Mensual:  Sem 1 / Sem 2 / Sem 3 / Sem 4
```

### 🕐 Vista Empleado — EmpleadoDashboard

#### Panel de botones de asistencia

```
[ ENTRADA ]  [ Inicio Break  ]  [ Inicio Almuerzo ]  [ SALIDA ]
             [ Fin Break     ]  [ Fin Almuerzo    ]

[ BAÑO ]  [ Documentos ]  [ Rec. Honorarios ]
```

#### Tarjetas de registros del día

Muestra las marcaciones del día actual: hora entrada, salida, breaks, almuerzo, tiempo en baño.

#### Calendario de asistencia

Componente `AttendanceCalendar` que muestra el mes actual con colores por estado.

### 🔢 Datos necesarios del backend

```typescript
// GET /dashboard/kpis
interface KpisDashboard {
  empleadosActivos: number;
  asistenciaHoyPct: number;
  tardanzasHoy: number;
  ausentesHoy: number;
}

// GET /dashboard/chart?periodo=semanal
interface ChartPoint {
  periodo: string; // "Lun", "Mar"...
  temprano: number;
  tardanza: number;
  falta: number;
}
```

---

## 03 · Reporte Diario (Admin/Supervisor)

### 🗺 Flujo

```
/asistencia
    ↓
Filtros: fecha del reporte + búsqueda por nombre
    ↓
GET /asistencia?fecha=&search=
    ↓
Tabla con columnas: ID · Nombre · Estado · Entrada · Break · Almuerzo · Baño · Salida
    ↓
KPIs rápidos arriba: Empleados · Asistieron · Puntuales · Tardanzas · Ausentes
```

### 📋 Tabla de registros

| Columna      | Tipo   | Descripción                                 |
| ------------ | ------ | ------------------------------------------- |
| `id`         | string | Código del empleado (ej: `29481`)           |
| `nombre`     | string | Nombre completo                             |
| `estado`     | badge  | `Puntual` 🟢 / `Tardanza` 🟡 / `Ausente` 🔴 |
| `entrada`    | string | `08:00 AM` o `--:--`                        |
| `break`      | string | `10:15 / 10:30`                             |
| `almuerzo`   | string | `13:00 / 14:00`                             |
| `tiempoBaño` | string | `00:15:00`                                  |
| `salida`     | string | `05:00 PM` o `--:--`                        |

### 🔢 KPIs de la tabla

```
EMPLEADOS: 70  |  ASISTIERON: 59 (+94.6%)  |  PUNTUALES: 45  |  TARDANZAS: 14  |  AUSENTES: 5
```

### ⚙️ Lógica de filtros

```typescript
// Filtros disponibles
const [fecha, setFecha] = useState<Date | undefined>();
const [searchTerm, setSearchTerm] = useState("");

// Filtrado en cliente (provisional)
const filtrados = registros.filter((r) =>
  r.nombre.toLowerCase().includes(searchTerm.toLowerCase()),
);
```

---

## 04 · Registro de Asistencia (Empleado)

### 🗺 Flujo

```
/reporte_diario
    ↓
Empleado ve sus botones de marcación
    ├── ENTRADA → POST /asistencia/entrada
    ├── INICIO BREAK → POST /asistencia/break/inicio
    ├── FIN BREAK → POST /asistencia/break/fin
    ├── INICIO ALMUERZO → POST /asistencia/almuerzo/inicio
    ├── FIN ALMUERZO → POST /asistencia/almuerzo/fin
    ├── BAÑO → POST /asistencia/bano/inicio (timer automático)
    └── SALIDA → POST /asistencia/salida
    ↓
Tarjetas resumen del día (horas registradas)
```

### ⚠️ Estado actual

Los botones están renderizados pero **sin lógica de estado** implementada. Al hacer clic no ocurre nada todavía. La implementación completa requiere:

1. Detectar qué botones están disponibles (no puedes marcar "Fin Break" sin haber marcado "Inicio Break")
2. Mostrar el estado actual del empleado (¿está en break? ¿en almuerzo?)
3. Persistir en el backend

### 🔢 Estados posibles del empleado en el día

```
Sin iniciar → En turno → En break → En almuerzo → En baño → Finalizado
```

---

## 05 · Estadísticas / Historial

### 🗺 Flujo

```
/estadisticas
    ↓
Panel de 9 filtros en cascada:
  Tipo Empleado → Cargo → Área → Campaña → Mes → Año → Supervisor → Empleado → Tipo
    ↓
[Aplicar Filtro]
    ↓
Resultado: tabla + calendario mensual del empleado seleccionado
```

### 🔍 Filtros disponibles

| Filtro           | Tipo   | Depende de    |
| ---------------- | ------ | ------------- |
| Tipo Empleado    | Select | —             |
| Cargo            | Select | Tipo Empleado |
| Área             | Select | Cargo         |
| Campaña          | Select | —             |
| Mes              | Select | —             |
| Año              | Select | —             |
| Supervisor       | Select | —             |
| Empleado         | Select | Supervisor    |
| Tipo de registro | Select | —             |

### 📅 Calendario de asistencia

```typescript
// Cada día del calendario tiene:
interface DiaCalendario {
  dia: number;
  valor?: string; // "6:48" (hora entrada) o "FALTA"
  tipo: "asistencia" | "tardanza" | "falta" | "feriado" | "vacaciones";
  subtexto?: string; // Texto adicional, ej: "Familia Mendoza"
  hoy?: boolean;
  esMesActual: boolean;
}
```

### 🎨 Colores del calendario

| Estado       | Color de fondo | Color de texto |
| ------------ | -------------- | -------------- |
| `asistencia` | verde claro    | verde oscuro   |
| `tardanza`   | ámbar claro    | ámbar oscuro   |
| `falta`      | rojo claro     | rojo oscuro    |
| `feriado`    | gris claro     | gris           |
| `vacaciones` | azul claro     | azul           |
| `hoy`        | outline azul   | azul           |

### 📑 Tabs de resultados

```
[ Asistencia ] [ Historial ] [ Detalle ]
```

---

## 06 · Ranking de Empleados

### 🗺 Flujo

```
/ranking
    ↓
Selector: [ Asistencia | Ventas ]
    ↓
Podio 3D interactivo (Top 3) + KPIs + Tabla posiciones 1-8+
```

### 🏆 Podio Top 3

| Posición | Layout                      | UI                                    |
| -------- | --------------------------- | ------------------------------------- |
| 1°       | Centro, card principal      | `ProfileCard` grande + label flotante |
| 2°       | Izquierda, card secundaria  | `ProfileCard` plata + label flotante  |
| 3°       | Derecha, card secundaria    | `ProfileCard` bronce + label flotante |

Cada `ProfileCard` conserva tilt/holograma propio: el mouse rota la card, no el fondo. El bloque inferior de info se oculta para dejar solo nombre, subtítulo y avatar.

### 📊 Tabla de posiciones

```
Pos | Avatar | Nombre | Área | Valor | Progreso (barra) | Tendencia
 1  |  CR    | Carlos Ruiz | Ventas | 100% | ████████████ 100% | ↑
 2  |  AB    | Ana Belén   | Mktg   | 98%  | ███████████░  98%  | ↑
```

### 🔢 Datos

**Ranking Asistencia:**

```typescript
{ pos, nombre, valor: "100%", area, pct: 100, avatar: "CR" }
```

**Ranking Ventas:**

```typescript
{ pos, nombre, valor: "$12,450", area, pct: 100, avatar: "RD" }
```

### ✨ Loading

Skeleton cards mientras carga (`isLoading` state + setTimeout 800ms mock).

---

## 07 · Gestión de Empleados

### 🗺 Flujo

```
/empleados  [Solo Admin]
    ↓
KPIs: Total | Activos | Inactivos
    ↓
Búsqueda en tiempo real por nombre
    ↓
Tabla de empleados con acciones por fila
    ├── 👁 VER    → <EmpleadoViewModal>
    ├── ✏️ EDITAR → <EmpleadoFormModal> (modo edición)
    ├── 📖 LIBRETA → <EmpleadoLibretaModal> (calendario asistencia)
    └── 🗑 ELIMINAR → confirm → soft delete (status = Inactivo)

Botón "Agregar Empleado" → <EmpleadoFormModal> (modo creación)
```

### 📋 Columnas de la tabla

| Columna   | Descripción                                 |
| --------- | ------------------------------------------- |
| Avatar    | Foto o iniciales del empleado               |
| Nombre    | Nombre completo                             |
| Tipo      | `Administrador` / `Estructura` / `Empleado` |
| Cargo/Rol | `Asesor`, `Vendedor`, `Cerrador`...         |
| Área      | `Vodafone` / `Slamin` / `Común`             |
| Horario   | `9:00 am - 19:00 pm`                        |
| Estado    | Badge `Activo` 🟢 / `Inactivo` 🔴           |
| Acciones  | Ver · Editar · Libreta · Eliminar/Restaurar |

### 🪟 Modal VER (`EmpleadoViewModal`)

Muestra todos los datos del empleado en formato de ficha:

- Foto + nombre + cargo
- Datos personales (DNI, teléfono, email)
- Datos laborales (área, campaña, horario, fecha ingreso)
- Estado actual

### 🪟 Modal CREAR/EDITAR (`EmpleadoFormModal`)

```typescript
// Campos del formulario
interface EmpleadoForm {
  nombre: string;
  email: string;
  tipo: TipoEmpleado;
  puesto: Puesto;
  area: Campania;
  horario: string;
  status: EstadoEmpleado;
  esPadreMadre: boolean; // Switch
  tipoEmpleado: "normal" | "externo";
  // ... más campos
}
```

Funcionalidades:

- Campo `esPadreMadre` aparece cuando se marca el switch
- Selector `tipoEmpleado` cambia el formulario
- Validación básica antes de guardar

### 🪟 Modal LIBRETA (`EmpleadoLibretaModal`)

Calendario mensual con los estados de asistencia del empleado:

```
Estado            Color
presente    →     verde
tarde       →     ámbar
ausente     →     rojo
feriado     →     gris
vacaciones  →     azul
```

Los estados son editables (click en el día → cicla entre estados).

### 🔢 Datos del empleado

```typescript
interface Empleado {
  id: number;
  nombre: string;
  tipo: "Administrador" | "Estructura" | "Empleado";
  puesto: string; // Asesor, Vendedor, Cerrador, Soporte, Fidelización, Backoffice
  area: string; // Vodafone, Slamin, Común
  status: "Activo" | "Inactivo";
  horario: string;
  photoUrl?: string;
  esPadreMadre: boolean;
  tipoContrato: "normal" | "externo";
}
```

---

## 08 · Gestión de Equipos

### 🗺 Flujo

```
/equipos
    ↓
page.tsx detecta rol
    ├── Admin      → <AdminEquipos>      (CRUD completo)
    └── Supervisor → <SupervisorEquipos> (lectura y detalle)

AdminEquipos:
    ↓
Al entrar se muestran todos los equipos
    ↓
KPIs: equipos | activos | integrantes
    ↓
Filtros: búsqueda + campaña + estado
    ↓
Grid de cards:
    ├── VER → detalle completo del equipo, supervisor, métricas y miembros
    ├── EDITAR → nombre, código, campaña, estado, supervisor, objetivo
    └── ELIMINAR → confirmación
    ↓
NUEVO EQUIPO → crea equipo con selección opcional de integrantes
```

### 📋 Estados de equipo

| Estado        | Color badge | Descripción                         |
| ------------- | ----------- | ----------------------------------- |
| `Activo`      | verde       | Equipo operativo                     |
| `En Pausa`    | ámbar       | Equipo temporalmente detenido        |
| `Reestructuración` | azul   | Equipo en reorganización             |

### 🔢 Estructura de datos

```typescript
interface Equipo {
  id: string;
  nombre: string;
  codigo: string;
  campania: string;
  estado: "Activo" | "En Pausa" | "Reestructuración";
  supervisor: SupervisorEquipo;
  objetivo: string;
  descripcion: string;
  turno: string;
  ubicacion: string;
  fechaCreacion: string;
  productividad: number;
  asistencia: number;
  miembros: MiembroEquipoDetalle[];
}

interface MiembroEquipoDetalle {
  id: number;
  codigo: string;
  nombre: string;
  puesto: string;
  campania: string;
  estado: "Activo" | "Ausente" | "Capacitación";
  productividad: number;
}
```

### 🗂 Organización de datos (mock)

Los equipos viven como entidades completas en `equipos.mock.ts`:

```typescript
export const equiposMock: Equipo[] = [...]
export const supervisoresEquipoMock: SupervisorEquipo[] = [...]
```

### 👥 Reglas de integrantes

- Un empleado solo puede pertenecer a un equipo activo dentro del tablero.
- Al crear o editar un equipo, los empleados ya usados en otro equipo aparecen bloqueados.
- Un supervisor puede estar asignado a varios equipos como responsable operativo.

---

## 09 · Comisiones y Bonos

### 🗺 Flujo por rol

```
/comision
    ↓
page.tsx detecta rol
    ├── Admin      → <AdminComision>
    ├── Supervisor → <SupervisorComision>
    └── Empleado   → <EmpleadoComision>
```

### 👑 Vista Admin (`AdminComision`)

```
Métricas globales:
  Ventas totales | Ventas firmadas | Cierres completos | Canceladas

Tabla de asesores con métricas:
  Asesor | Campaña | Estado | Fecha
  [Ver ventas] → drill-down al asesor seleccionado
```

### 🎯 Vista Supervisor (`SupervisorComision`)

```
Métricas del equipo:
  150 Ventas | 85 Firmadas | 60 Cierres | 20 Canceladas

Tabla de asesores del equipo
  → click "Ver ventas" → lista de conversiones del asesor
                         → puede agregar/editar ventas

Modal agregar/editar venta:
  DNI | Nombre | Campaña | Operador Donante | Operador Contrata | Estado
```

#### Flujo drill-down del supervisor

```
Tabla asesores (vista 1)
    ↓ click [Ver Ventas]
Tabla conversiones del asesor (vista 2)
    ↓ [← Volver]
Tabla asesores (vista 1)
```

### 👷 Vista Empleado (`EmpleadoComision`)

```
Tabla personal de ventas:
  DNI | Nombre Cliente | Campaña | Estado | Fecha

Botón "Agregar venta":
  → Modal con formulario completo
```

### 🔢 Datos de una venta

```typescript
interface Venta {
  id: number;
  dniCliente: string;
  nombreCliente: string;
  campana: string;
  operadorDonante?: string;
  operadorContrata?: string;
  estado: "Activa" | "FIRMADO" | "CIERRE COMPLETO" | "Cancelada";
  fecha: string; // DD/MM/YYYY
}
```

### 🎨 Colores de estado de venta

| Estado            | Color |
| ----------------- | ----- |
| `CIERRE COMPLETO` | verde |
| `FIRMADO`         | azul  |
| `Activa`          | ámbar |
| `Cancelada`       | rojo  |

---

## 10 · Noticias / Comunicaciones

### 🗺 Flujo por rol

```
/noticias
    ↓
page.tsx detecta rol
    ├── Admin      → <AdminNoticias>      (puede editar TODO el contenido)
    ├── Supervisor → <SupervisorNoticias> (puede ver y reaccionar)
    └── Empleado   → <EmpleadoNoticias>  (puede ver y publicar chistes)
```

### 📰 Estructura de la página

```
┌─────────────────────────────────────────────────────┐
│  BANNER PRINCIPAL (editable por admin)               │
│  "¡Gana la Smart TV de tus sueños!" + imagen         │
│  Tag: EVENTO EXCLUSIVO | [Admin: botón editar]        │
└─────────────────────────────────────────────────────┘

┌──────────────────┐  ┌──────────────────────────────┐
│  RANKING RÁPIDO  │  │  NEWS CARD 1                 │
│  Top 3 empleados │  │  "Taller de Liderazgo 2024"  │
│  [Ver ranking]   │  └──────────────────────────────┘
└──────────────────┘  ┌──────────────────────────────┐
                      │  NEWS CARD 2                 │
                      │  "Protocolos de Seguridad"   │
                      └──────────────────────────────┘

┌─────────────────────────────────────────────────────┐
│  SECCIÓN DE CHISTES + HUMOR LABORAL                  │
│  [Jokes actuales con likes/dislikes]                 │
│  [Formulario para publicar chiste]                   │
└─────────────────────────────────────────────────────┘
```

### ✏️ Capacidades del Admin

- **Editar banner principal**: título, descripción, imagen, tag
- **Agregar news cards**: título, descripción, imagen, tag, color
- **Eliminar news cards**
- **Modal "Bases del sorteo"**: reglas del evento
- **Modal "Ranking completo"**: Top 20 con ventas + eficiencia

### 🔢 Estructura de datos

```typescript
// Banner principal
interface BannerPrincipal {
  title: string;
  description: string;
  image: string; // URL de imagen
  tag: string;
}

// Tarjeta de noticia
interface NewsCard {
  id: number;
  title: string;
  description: string;
  image: string;
  tag: string;
  color: string; // HEX, ej: "#0089bd"
  extra?: string; // Texto adicional, ej: "45 Inscritos"
}

// Chiste
interface Chiste {
  id: number;
  author: string;
  initials: string; // Iniciales para avatar
  ago: string; // Texto relativo: "Hace 1 hora"
  text: string;
  likes: number;
  dislikes: number;
}
```

### 🏆 Modal Ranking Top 20

```typescript
// Datos del ranking en noticias
Array.from({ length: 20 }, (_, i) => ({
  pos: i + 1,
  name: string,
  sales: number, // Ventas del mes
  efficiency: string, // "98.5%"
}));
```

---

## 11 · Chat Interno

### 🗺 Flujo

```
/chat
    ↓
Layout split:
  ┌──────────────────┬────────────────────────────────┐
  │  CONTACTOS       │  ÁREA DE MENSAJES              │
  │  (sidebar 1/3)   │  (2/3 del ancho)               │
  │                  │                                │
  │  [Búsqueda]      │  Header: avatar + nombre       │
  │                  │  + botones: llamada, video      │
  │  • Carlos Mendoza│                                │
  │  • Beatriz Luna  │  Historial de mensajes         │
  │  • Héctor Soto   │  (scroll automático al fondo)  │
  │                  │                                │
  │                  │  Input + send + mic + adjuntar │
  └──────────────────┴────────────────────────────────┘
```

### 💬 Lógica de mensajes

```
Cambiar de contacto
    → useEffect lee localStorage(`chat_storage_${chatActivo.id}`)
    → carga historial del contacto seleccionado
    → resetea estado de edición

Enviar mensaje
    → if (editandoId) → editar mensaje existente
    → else → agregar nuevo mensaje al array
    → guardar en localStorage
    → scroll al fondo automáticamente

Eliminar mensaje
    → dropdown del mensaje → "Eliminar"
    → filter del array de mensajes
    → guardar en localStorage

Editar mensaje
    → dropdown → "Editar"
    → setEditandoId + setText con el texto actual
    → input se llena con el texto existente
    → al enviar → actualiza el mensaje (editado: true)
```

### 🔢 Estructura del mensaje

```typescript
interface Mensaje {
  id: number;
  texto: string;
  remitente: "yo" | "majo"; // yo = usuario logueado, majo = el contacto
  hora: string; // "8:00 AM"
  editado?: boolean;
}
```

### 🔢 Estructura del contacto

```typescript
// En mock/chat: contactos por rol
interface Contacto {
  id: string;
  nombre: string;
  avatar?: string; // URL de imagen
  cargo: string;
}

// Admin ve: supervisores
// Supervisor ve: empleados de su equipo
// Empleado ve: su supervisor
```

### 💾 Persistencia actual

```
localStorage key: `chat_storage_${contacto.id}`
value: JSON.stringify(Mensaje[])
```

> ⚠️ **Migración pendiente:** Reemplazar localStorage por WebSocket (Socket.io) para chat en tiempo real.

---

## 12 · Documentos y Archivos

### 🗺 Flujo

```
/documentos  [Solo Admin]
    ↓
Filtros: Mes + Supervisor
    ↓
Tabla de documentos filtrados
    ├── 👁 VER     → preview del documento
    ├── ⬇️ DESCARGAR → descarga el archivo
    └── 🗑 ELIMINAR  → confirm + remove

Botón "Subir Documento" → Modal upload:
    Selector Supervisor
    Selector Área (Sistemas, RRHH, Ventas, Calidad)
    Selector Mes (enero_2026, febrero_2026...)
    Input file (drag-zone)
    [Subir]
```

### 📋 Columnas de la tabla

| Columna           | Descripción                              |
| ----------------- | ---------------------------------------- |
| Avatar supervisor | Foto circular del supervisor             |
| Nombre            | Nombre del documento                     |
| Supervisor        | Nombre del supervisor responsable        |
| Área              | Departamento (Sistemas, RRHH, Ventas...) |
| Fecha             | Fecha de subida                          |
| Acciones          | Ver · Descargar · Eliminar               |

### 🔢 Estructura del documento

```typescript
interface Documento {
  id: string;
  nombre: string;
  supervisorId: string; // FK → empleados.id
  supervisor: string; // Nombre display
  area: string;
  descripcion?: string;
  mes: string; // "enero_2026"
  foto?: string; // Avatar del supervisor (URL)
  fileUrl?: string; // Azure Blob URL
  fechaSubida: string;
}
```

### 📅 Opciones de mes (filtro)

```
todos | enero_2026 | febrero_2026 | marzo_2026 | abril_2026 | ...
```

---

## 13 · Recibos de Honorarios

### 🗺 Flujo

```
/honorarios  [Solo Admin]
    ↓
Filtros: Empleado + Mes
    ↓
Tabla de recibos
    ├── SUBIDO     → Badge verde
    ├── EN PROCESO → Badge ámbar
    └── NO SUBIDO  → Badge rojo
    ↓
Acciones por fila:
    ├── ⬆️ SUBIR   → abre input[file] oculto → actualiza estado a "Subido"
    ├── 👁 VER    → preview del PDF
    ├── ✏️ EDITAR → modal cambiar estado
    └── 🗑 ELIMINAR
```

### 🔢 Estructura del recibo

```typescript
interface ReciboHonorarios {
  id: number;
  empleado: string; // Nombre completo en MAYÚSCULAS
  estado: "Subido" | "En Proceso" | "No subido";
  fecha: string; // "DD/MM/YY" o "---"
  fileUrl?: string; // Azure Blob URL
}
```

### 🎨 Colores de estado

| Estado     | Badge                         |
| ---------- | ----------------------------- |
| Subido     | `bg-green-100 text-green-700` |
| En Proceso | `bg-amber-100 text-amber-700` |
| No subido  | `bg-red-100 text-red-700`     |

### 🔢 Datos de empleados con recibos (mock)

10 empleados listados: Aaron Sanchez, Andre Llerena, Andreina Rivadeneyra, Ariana Huaccha, Carmen Barrera, Daniella Chuquiviguel, Dourelys Nuñez, Emili Vasquez, Enrique Coronado, Luis Ramirez.

---

## 14 · Facturación de Pago

### 🗺 Flujo

```
/facturas  [Solo Admin]
    ↓
Filtro por empleado
    ↓
Tabla de facturas con monto, RUC, estado
    ↓
Acciones:
    ├── ⬆️ SUBIR COMPROBANTE → input file
    ├── 👁 VER
    ├── ✏️ EDITAR
    └── 🗑 ELIMINAR
```

### 🔢 Estructura de factura

```typescript
interface Factura {
  id: number;
  empleado: string;
  ruc: string; // 11 dígitos
  monto: number; // Decimal, ej: 2500.00
  estado: "Pagado" | "Pendiente";
  fecha: string; // DD/MM/YY
  fileUrl: string | null;
}
```

### 🎨 Colores de estado

| Estado    | Badge                         |
| --------- | ----------------------------- |
| Pagado    | `bg-green-100 text-green-700` |
| Pendiente | `bg-amber-100 text-amber-700` |

---

## 15 · Exportar Reportes

### 🗺 Flujo

```
/exportar  [Admin + Supervisor]
    ↓
Cards descriptivas por tipo de reporte:
  📊 Asistencia | 💰 Comisiones | 👥 Empleados | 🧾 Honorarios

Botón "Descargar Excel" en cada card
    ↓
Abre modal de progreso:
    Progress bar: 0% → 100% (animación ~3s)
    → Dispara descarga del archivo .xlsx
    → Cierra modal automáticamente
```

### ⚙️ Lógica de la barra de progreso

```typescript
const handleDownload = () => {
  setIsExporting(true);
  setProgress(0);

  const interval = setInterval(() => {
    setProgress((prev) => {
      if (prev >= 100) {
        clearInterval(interval);
        setTimeout(() => setIsExporting(false), 1000);
        return 100;
      }
      return prev + 5; // +5% cada 150ms → 3 segundos total
    });
  }, 150);
};
```

> La descarga real del archivo debe implementarse en el callback cuando `progress === 100`.

---

## 16 · Justificaciones

### 🗺 Flujo

```
/justificaciones  [Solo Admin]
    ↓
Dashboard con KPIs por estado:
    Pendiente | Aprobado | Desaprobado
    ↓
Tabs:
    [Tablero] [Pendientes] [Aprobadas] [Desaprobadas]
    ↓
Cards por estado:
    ├── Pendiente → [Ver documento] [Descargar PDF] [Aprobar] [Desaprobar]
    └── Aprobado/Desaprobado → [Ver documento] [Descargar PDF]

Modal DOCUMENTO:
    Vista previa interna normalizada como documento administrativo
    [Abrir en otra ventana] sin descargar
    [Descargar PDF] siempre descarga .pdf
    El archivo original puede ser PDF, imagen, Word, Excel u otro tipo

Modal EDITAR:
    Cambiar estado: Pendiente → Aprobado / Desaprobado
    Agregar observación
```

### 🔢 Estructura de justificación

```typescript
interface Justificacion {
  id: number;
  empleado: string;
  codigo: string; // "1 - Codigo"
  estado: "Pendiente" | "Aprobado" | "Desaprobado";
  solicitanteRol: "employee" | "supervisor";
  tipo: string; // "Cita medica", "Viaje"...
  casos: number;
  fechaInicio: string;
  fechaFin: string;
  fechas: string; // "2025-04-01 - 2025-12-31"
  casoDetalle: string;
  documento: {
    originalName: string;
    mimeType: string;
    sizeLabel: string;
    uploadedAt: string;
    previewTitle: string;
    previewText: string;
  };
  dept: string; // "Depto. Operaciones"
  comentarioAdmin?: string;
}
```

### 🎨 Colores de estado

| Estado    | Badge                         |
| --------- | ----------------------------- |
| Pendiente | `bg-amber-100 text-amber-700` |
| Aprobado  | `bg-green-100 text-green-700` |
| Desaprobado | `bg-red-100 text-red-700`  |

### 🧩 Layout de vista

- `Tablero` divide la gestión en tres columnas: pendientes, aprobadas y desaprobadas.
- Cada tab por estado renderiza sus solicitudes en una grilla responsive de hasta tres columnas.
- Las cards mantienen altura uniforme para mejorar comparación, escaneo y acciones repetidas.

---

## 17 · Formularios RRHH / Catálogos

### 🗺 Flujo

```
/formularios  [Solo Admin]
    ↓
Selector de categoría: [ Bancos | Departamentos | Cargos ]
    ↓
Tabla de opciones de la categoría seleccionada
    ├── Drag handle (⠿) para reordenar
    ├── ✏️ Editar inline (click → input)
    └── 🗑 Eliminar

Campo de texto + [Agregar] para nueva opción
```

### 🔢 Categorías disponibles

```typescript
type CategoriaCatalogo = 'bancos' | 'departamentos' | 'cargos'

// Opciones por categoría (mock):
bancos:       BCP, BBVA, Scotiabank, Banco Nacional
departamentos: Lima, Arequipa, Cusco
cargos:       Supervisor, Ejecutivo

// Estructura de cada item:
interface CatalogoItem {
  id: number
  nombre: string
  orden: number
  activo: boolean
}
```

### 🔄 Lógica drag-and-drop

```typescript
const [draggedId, setDraggedId] = useState<number | null>(null);

// onDragStart → setDraggedId(item.id)
// onDrop → reordenar array, actualizar orden
// onDragEnd → setDraggedId(null)
```

### 📋 Uso de los catálogos en el sistema

| Catálogo      | Usado en                                    |
| ------------- | ------------------------------------------- |
| Bancos        | Formulario de registro · Perfil corporativo |
| Departamentos | Formulario de registro                      |
| Cargos        | Gestión de empleados · Equipos              |

---

## 18 · Gestión de Tareas

### 🗺 Flujo

```
/tareas
    ↓
TareasContainer detecta rol desde layout session
    ├── Admin      → ve todo, crea, asigna, cancela, elimina y revisa
    ├── Supervisor → ve tareas asignadas o bajo su revisión, entrega y revisa
    └── Empleado   → ve sus tareas, inicia y envía evidencia
    ↓
KPIs:
    Total visibles | Por revisar | En curso | Completadas
    ↓
Tabs por estado:
    Todas | Pendientes | En progreso | En revisión | Devueltas | Completadas
    ↓
Cards:
    Grilla compacta de hasta 5 columnas
    [Ver] [Iniciar] [Entregar] [Revisar] [Cancelar] [Eliminar] según rol/estado
    ↓
Modales:
    Ver detalle → responsable, supervisor, entregable, evidencia e historial
    Nueva tarea → asignado, supervisor, prioridad, vencimiento, entregable
    Enviar tarea → comentario + nombre de evidencia
    Revisar entrega → aprobar o devolver con mensaje
```

### 🔢 Estructura de tarea

```typescript
interface Tarea {
  id: string | number;
  titulo: string;
  descripcion: string;
  categoria: CategoriaTarea;
  prioridad: "Baja" | "Media" | "Alta" | "Crítica";
  estado: "Pendiente" | "En Progreso" | "En Revisión" | "Devuelta" | "Completada" | "Cancelada";
  progreso: number;
  asignadoA: TareaPersona;
  asignadoPor: TareaPersona;
  supervisor: TareaPersona;
  fechaCreacion: string;
  fechaVencimiento: string;
  entregableEsperado: string;
  evidencias: TareaEvidencia[];
  actividad: TareaActividad[];
}
```

### ✅ Capacidades implementadas

- Admin crea tareas para empleados o supervisores y define supervisor revisor.
- Responsable inicia tarea, sube evidencia simulada y la envía a revisión.
- Supervisor/admin aprueba o devuelve con observación.
- Admin puede cancelar o eliminar tareas.
- La card mantiene historial, progreso, evidencia, prioridad y estado.

---

## 19 · Perfil Corporativo

### 🗺 Flujo

```
/perfil
    ↓
useAuth() → obtiene rol
getRoleLabel() → "Administrador de Sistemas" | "Supervisor Senior" | "Colaborador Operativo"
    ↓
Layout grid 12 columnas:
  ┌────────────────┬─────────────────────────────────────┐
  │  Col 4/12      │  Col 8/12                           │
  │  Foto + nombre │  Datos personales                   │
  │  + cargo       │  Datos de contacto                  │
  │  + badges      │  Datos laborales                    │
  │  + acciones    │  Datos bancarios                    │
  └────────────────┴─────────────────────────────────────┘
```

### 📋 Secciones del perfil

**Columna izquierda:**

- Foto de perfil (240×240, object-cover, border)
- Nombre completo
- Cargo según rol
- Badges: código empleado, fecha ingreso, etc.
- Botones: Editar perfil, Cambiar contraseña, Cerrar sesión

**Columna derecha — 4 secciones:**

| Sección               | Campos                                                           |
| --------------------- | ---------------------------------------------------------------- |
| **Datos Personales**  | Nombre completo · DNI · Fecha nacimiento · Género                |
| **Datos de Contacto** | Email corporativo · Teléfono · Dirección · Referencia            |
| **Datos Laborales**   | Cargo · Área · Campaña · Horario · Tipo contrato · Fecha ingreso |
| **Datos Bancarios**   | Banco · Tipo cuenta · N° cuenta · CCI · RUC                      |

### 🔢 Lógica del rol

```typescript
const getRoleLabel = (role: string) =>
  ({
    admin: "Administrador de Sistemas",
    supervisor: "Supervisor Senior / CEO",
    employee: "Colaborador Operativo",
    default: "Usuario del Sistema",
  })[role] ?? "Usuario del Sistema";
```

### ✨ UI Notable

- Layout flat design (sin sombras, bordes sutiles)
- Overlay de edición en la foto (negro translúcido al hover)
- Tipografía grande para el nombre (`text-2xl font-black`)
- Fecha y hora en tiempo real en el header (`useClock()`)

---

## 📊 Resumen de Permisos por Módulo

| Módulo                         | Admin | Supervisor | Empleado          |
| ------------------------------ | ----- | ---------- | ----------------- |
| Layout Dashboard               | ✅    | ✅         | ✅                |
| Dashboard (KPIs + chart)       | ✅    | ❌         | ❌                |
| Dashboard (botones asistencia) | ❌    | ❌         | ✅                |
| Reporte Diario (tabla)         | ✅    | ✅         | ❌                |
| Registro Asistencia (botones)  | ❌    | ❌         | ✅                |
| Estadísticas Historial         | ✅    | ✅         | ❌                |
| Ranking                        | ✅    | ✅         | ✅ (solo lectura) |
| Gestión Empleados (CRUD)       | ✅    | ❌         | ❌                |
| Equipos (todos)                | ✅    | ❌         | ❌                |
| Equipos (propio)               | ❌    | ✅         | ❌                |
| Comisiones (gestión global)    | ✅    | ❌         | ❌                |
| Comisiones (equipo propio)     | ❌    | ✅         | ❌                |
| Comisiones (propias)           | ❌    | ❌         | ✅                |
| Noticias (editar)              | ✅    | ❌         | ❌                |
| Noticias (ver + chistes)       | ✅    | ✅         | ✅                |
| Chat                           | ✅    | ✅         | ✅                |
| Documentos                     | ✅    | ❌         | ❌                |
| Honorarios                     | ✅    | ❌         | ❌                |
| Facturas                       | ✅    | ❌         | ❌                |
| Exportar                       | ✅    | ✅         | ❌                |
| Justificaciones                | ✅    | ❌         | ❌                |
| Formularios RRHH               | ✅    | ❌         | ❌                |
| Tareas (crear/asignar)         | ✅    | ⚠️         | ❌                |
| Tareas (completar propias)     | ❌    | ❌         | ✅                |
| Perfil                         | ✅    | ✅         | ✅                |

---

<div align="center">

**MODULES.md** · Majo Covisian Group · v0.1.0  
Actualiza este documento cada vez que se implemente o modifique un módulo.

</div>
