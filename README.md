# Majo Frontend

Aplicación web de gestión de asistencia, empleados, equipos, documentos, tareas, noticias, reportes y comunicación interna.

## Resumen

- Framework: Next.js 16 con App Router.
- Librería de interfaz: React 19.
- Lenguaje: TypeScript.
- Estilos: Tailwind CSS 4 y `tw-animate-css`.
- Componentes accesibles: Radix UI y `radix-ui`.
- Iconos: Lucide React.
- Cliente HTTP: Axios y `fetch`.
- Tiempo real: Socket.IO Client.
- Fechas: `date-fns` y `dayjs`.
- Gráficos: Recharts.
- Formularios y validación visual: componentes propios y utilidades de Radix.
- Sanitización: DOMPurify.
- Temas: `next-themes`.
- Animaciones y carruseles: Embla Carousel.
- Visualización 3D: Three.js.
- Notificaciones: Sonner.

## Arquitectura

```mermaid
flowchart LR
    Browser[Usuario / Navegador] --> Next[Next.js App Router]
    Next --> Pages[src/app]
    Next --> Features[src/features]
    Features --> API[Axios / fetch]
    Features --> Socket[Socket.IO Client]
    API --> Backend[NestJS Backend /api]
    Socket --> BackendWS[Gateways Socket.IO]
```

La aplicación combina páginas del App Router con módulos funcionales en `src/features`. Los servicios de cada módulo encapsulan las llamadas HTTP y los hooks administran estado, carga, sockets y sincronización visual.

## Estructura de carpetas

- `src/app/`: rutas, layouts, páginas y route handlers de Next.js.
- `src/app/(auth)/`: login y registro.
- `src/app/(dashboard)/`: páginas protegidas del sistema.
- `src/components/`: componentes UI reutilizables y proveedores.
- `src/features/`: módulos funcionales organizados por dominio.
- `src/context/`: contextos globales.
- `src/hooks/`: hooks compartidos.
- `src/lib/`: Axios, API, sockets, media, autenticación y utilidades.
- `src/types/`: contratos TypeScript.
- `src/data/`: datos auxiliares.
- `src/mocks/`: datos mock usados por algunas vistas y desarrollo.
- `public/`: iconos, imágenes, sonidos y recursos públicos.
- `middleware.ts`: control de acceso y redirecciones de navegación.

## Módulos funcionales

- Autenticación, login, registro y recuperación de sesión.
- Dashboard principal y control de asistencia.
- Asistencia y reportes diarios.
- Baños y temporizadores de uso.
- Horarios y feriados.
- Estadísticas y calendarios.
- Empleados, perfiles, hijos y solicitudes de registro.
- Equipos y supervisores.
- Documentos y uploads.
- Facturas y honorarios.
- Justificaciones.
- Tareas, evidencias y notificaciones.
- Noticias, anuncios y chistes.
- Comisiones de venta.
- Ranking.
- Exportación de reportes.
- Chat con mensajes, archivos, reacciones, grupos y notificaciones.

## Rutas principales

| Ruta | Función |
|---|---|
| `/login` | Inicio de sesión. |
| `/register` | Registro de usuario. |
| `/inicio` | Dashboard principal. |
| `/control-asistencia` | Asistencia y reportes. |
| `/reporte-diario` | Registro y control diario. |
| `/banos` | Gestión de baños. |
| `/chat` | Comunicación interna. |
| `/empleados` | Administración de empleados. |
| `/equipos` | Gestión de equipos. |
| `/estadisticas` | Estadísticas de asistencia. |
| `/documentos` | Documentos y archivos. |
| `/facturas` | Facturas. |
| `/honorarios` | Honorarios. |
| `/justificaciones` | Justificaciones. |
| `/noticias` | Noticias y anuncios. |
| `/tareas` | Tareas. |
| `/ranking` | Ranking de desempeño. |
| `/reportes` | Exportación de reportes. |
| `/horarios-feriados` | Horarios y feriados. |
| `/perfil` | Perfil del usuario. |

## Comunicación con el backend

El frontend consume el backend NestJS mediante:

- HTTP en `NEXT_PUBLIC_API_BASE_URL` o los alias compatibles `NEXT_PUBLIC_API_URL` y `NEXT_PUBLIC_SERVER_URL`.
- Socket.IO en `NEXT_PUBLIC_SOCKET_URL`.
- Cookies y tokens JWT según el flujo de autenticación.
- Rutas de archivos estáticos servidas por el backend bajo `/uploads`.

La URL base HTTP debe incluir `/api`:

```env
NEXT_PUBLIC_API_BASE_URL=https://api.tu-dominio.com/api
NEXT_PUBLIC_API_URL=https://api.tu-dominio.com/api
NEXT_PUBLIC_SERVER_URL=https://api.tu-dominio.com
NEXT_PUBLIC_SOCKET_URL=https://api.tu-dominio.com
```

La aplicación conserva `localhost` únicamente como fallback para desarrollo local. En VPS siempre se deben definir las variables antes de construir.

## Librerías principales

### Framework y runtime web

- `next`: routing, rendering, middleware, build y servidor de producción.
- `react`, `react-dom`: componentes y renderizado.
- `typescript`: tipado estático.
- `babel-plugin-react-compiler`: optimizaciones del compilador de React configuradas en Next.

### Red y tiempo real

- `axios`: clientes HTTP con interceptores, credenciales y redirección ante 401.
- `socket.io-client`: sockets para asistencia, chat, tareas, equipos, catálogos, horarios y otros eventos.
- `jose`: utilidades relacionadas con JWT en el frontend.

### Interfaz

- `@radix-ui/*`, `radix-ui`: diálogos, tooltips, avatar, separator, menús y primitives accesibles.
- `lucide-react`: iconos.
- `class-variance-authority`: variantes de componentes.
- `clsx` y `tailwind-merge`: composición de clases Tailwind.
- `cmdk`: comandos y búsqueda.
- `sonner`: notificaciones.
- `next-themes`: tema claro/oscuro.

### Datos y visualización

- `date-fns`, `dayjs`: fechas y horarios.
- `recharts`: gráficos.
- `react-day-picker`: selección de fechas.
- `embla-carousel-react`, `embla-carousel-autoplay`: carruseles.
- `emoji-picker-react`: selector de emojis.
- `three`: contenido 3D.
- `dompurify`: sanitización de contenido HTML.
- `twemoji`: representación de emojis.

### Desarrollo y estilos

- `tailwindcss` y `@tailwindcss/postcss`: estilos utilitarios.
- `eslint`, `eslint-config-next`: calidad y reglas de Next.
- `@types/*`: tipos para Node, React y dependencias.

## Variables de entorno

Copiar `.env.example` como `.env.production` para producción:

| Variable | Uso |
|---|---|
| `NEXT_PUBLIC_API_BASE_URL` | URL HTTP completa del backend incluyendo `/api`. |
| `NEXT_PUBLIC_API_URL` | Alias utilizado por módulos antiguos. |
| `NEXT_PUBLIC_SERVER_URL` | Origen del backend sin `/api`, usado por archivos y algunos módulos. |
| `NEXT_PUBLIC_SOCKET_URL` | Origen del backend para Socket.IO. |
| `NEXT_PUBLIC_GNEWS_API_KEY` | Opcional, usado por la ruta de noticias externas. |

Estas variables `NEXT_PUBLIC_*` se incorporan en el build. Si cambian, hay que volver a ejecutar `npm run build`.

## Instalación local

```bash
npm install
npm run dev
```

El frontend queda normalmente en `http://localhost:3000`, salvo que Next seleccione otro puerto.

Si se necesita limpiar el build local en Windows:

```bash
npm run clean-dev
```

## Comandos

```bash
npm run dev       # Desarrollo
npm run build     # Build optimizado de producción
npm run start     # Servidor Next de producción
npm run lint      # ESLint
```

## Producción

El frontend se ejecuta después de construirlo:

```bash
npm ci
npm run build
npm run start
```

En el VPS se recomienda ejecutar `npm run start` con PM2 y publicar el puerto interno mediante Nginx. La configuración completa está en `../DEPLOY_VPS.md`.

Nginx debe reenviar correctamente las peticiones normales al puerto del frontend y el backend debe conservar los headers de upgrade para Socket.IO.

## Rendimiento y timers

Los relojes de pantalla, contadores de pausa y temporizadores de baño se ejecutan en el navegador del usuario. No generan un proceso Node por segundo en el VPS.

Medidas actuales:

- El polling de respaldo del temporizador de baños ocurre cada 30 segundos y solo con usuario identificado.
- Los cambios normales de baños llegan por Socket.IO.
- Las reconexiones Socket.IO están limitadas a 10 intentos con espera máxima de 10 segundos.
- Los listeners se limpian al desmontar hooks y componentes.
- Las instancias de sockets no-chat se reutilizan mediante una caché por namespace.

## Seguridad

- No incluir `.env.production` ni tokens en el repositorio.
- Usar HTTPS en frontend, API y WebSockets.
- Configurar `CORS_ORIGINS` del backend con el dominio real.
- No exponer el puerto PostgreSQL.
- Mantener el backend detrás de Nginx y firewall.
- Validar archivos y conservar los límites de upload del backend.

## Validación antes de publicar

```bash
npm run lint
npm run build
```

Después del despliegue, comprobar login, navegación, carga de imágenes, documentos, chat y eventos en tiempo real desde el dominio HTTPS.
