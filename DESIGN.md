# DESIGN.md — Majo Covisian Group (Panel HR)

## 1. Visión general

Sistema interno de RR. HH. y control operativo (asistencia, empleados, ventas, documentos, honorarios). Interfaz de **panel administrativo** densa en datos, sobria y corporativa: fondo gris azulado muy claro, tarjetas blancas, un único azul de marca como acento y colores semánticos (verde, ámbar, rojo) solo para estados.

Tono visual: profesional, limpio, compacto. Títulos en mayúsculas con peso muy alto, etiquetas pequeñas con tracking amplio, mucha jerarquía por tamaño y peso en lugar de por color.

Roles de usuario: admin, supervisor, empleado, practicante. Idioma de la interfaz: español (Perú).

## 2. Color

### Marca
| Token | Hex | Uso |
|---|---|---|
| brand-900 | `#004a99` | Color principal: títulos de página, logo-caja, ítem activo del menú, botones primarios, hora/reloj |
| brand-600 | `#0061bd` | Eyebrows, iconos de acento, enlaces internos, hover de botón primario |
| brand-sky | `#38bdf8` | Acento sobre fondo oscuro |
| brand-link | `#0070f3` | Enlaces en el login ("Regístrate") |
| brand-button-login | `#0056b3` | Botón "Iniciar sesión" |

### Neutros (modo claro)
| Token | Hex | Uso |
|---|---|---|
| page-bg | `#f1f5f9` | Fondo del área principal (slate-100) |
| surface | `#ffffff` | Tarjetas, cabeceras, inputs |
| sidebar-bg | `#fafafa` | Sidebar y navbar |
| surface-subtle | `#f8fafc` | Encabezados de tabla, tarjetas internas, perfil |
| border | `#e2e8f0` | Bordes de tarjetas y separadores |
| border-soft | `#f1f5f9` | Separadores de filas |
| text-strong | `#0f172a` | Texto principal |
| text-body | `#334155` / `#475569` | Texto secundario |
| text-muted | `#64748b` | Etiquetas, subtítulos |
| text-faint | `#94a3b8` | Placeholders, ejes de gráfico |

### Semánticos
| Significado | Fondo | Borde | Texto/icono |
|---|---|---|---|
| Éxito / puntual / activo | `#ecfdf5` | `#a7f3d0` | `#047857` (`#10b981` en tendencias) |
| Advertencia / tardanza / seguimiento | `#fffbeb` | `#fde68a` | `#b45309` (`#d97706`) |
| Error / ausencia / caída | `#fff1f2` | `#fecdd3` | `#be123c` (`#e11d48`, `#f43f5e`) |
| Información / en curso | `#f0f9ff` | `#bae6fd` | `#0369a1` |

Los badges usan el color base al 10 % de relleno y 20 % de borde.

### Series de gráficos
Temprano `#22c55e` · Tardanza `#f97316` · Falta `#ef4444` · Descanso `#cbd5e1`. Áreas con degradado vertical del color al 30 % → 2 %.

### Accesos rápidos / acentos de módulo
Reporte diario `#0b61ab` · Estadísticas `#9120c8` · Documentos `#0a864a` · Honorarios `#e57200`.

### Modo oscuro
Fondo `#0f1b2d`, tarjeta `#16263d`, sidebar muy oscuro azulado, texto `#ffffff` / `#e2e8f0`, bordes azules translúcidos (24 %), primario celeste claro. El modo oscuro es de primera clase (toggle sol/luna en el navbar y en el login).

## 3. Tipografía

Familia única: **Inter** (400–900).

| Rol | Tamaño / peso | Notas |
|---|---|---|
| Título de página | 30 px · 900 · MAYÚSCULAS | color brand-900, interlineado 100 % |
| Título de tarjeta | 18–20 px · 700–900 · MAYÚSCULAS | tracking -2.5 % |
| Valor KPI | 36 px · 900 | tracking -5 % |
| Reloj | 30 px · 900 | tabular-nums |
| Texto base / celdas | 14 px · 500–600 | |
| Texto de tabla denso | 11–12 px · 500–700 | |
| Eyebrow | 10 px · 900 · MAYÚSCULAS | tracking 22–28 %, color brand-600 |
| Encabezado de tabla | 10 px · 700–900 · MAYÚSCULAS | tracking 5–10 %, color text-muted |
| Menú lateral | 10 px · 700 | secciones en MAYÚSCULAS, tracking 5 % |
| Badge | 10 px · 700–900 · MAYÚSCULAS | tracking 2.5 % |

## 4. Forma, elevación y espaciado

- Radio base: 10 px. Tarjetas del dashboard y cabeceras: **6 px**. Tarjetas de listas/tablas de gestión: **24 px**. Pills y botones de acción: **999 px**. Inputs: **12 px** (login: 6 px). Chips pequeños: 6–8 px.
- Sombras suaves: `sm` (y1, blur 2, 6 %), `lg` (y8, blur 12, -3, 12 %), `xl` (y16, blur 22, -5, 10–14 %). Bordes de 1 px `#e2e8f0` en casi todas las tarjetas.
- Padding de página: 32 px (desktop), 20 px (móvil). Separación entre secciones: 24 px. Rejilla de KPIs: 4 columnas, gap 16 px. Padding de tarjeta: 20–24 px.
- Íconos: **lucide**, trazo 2, 12–22 px según contexto (15 px en submenús, 18 px en acciones, 20–22 px en cajas de logo).

## 5. Estructura de la aplicación

- **Sidebar** 224 px (colapsable a 64 px): barra superior de 4 px en brand-900, logo completo + badge "HR", tarjeta de perfil (avatar, nombre, rol, badge "Activo"), secciones colapsables **PRINCIPAL · GESTIÓN · DOCUMENTOS**, bloque **CUENTA** al pie (Chat, Mi perfil, Cerrar sesión). Sección abierta: fondo brand-900 y texto blanco; subítems con línea guía izquierda; ítem activo en brand-900.
- **Navbar** 64 px fijo: botón de sidebar, caja con icono de edificio, "PANEL OPERATIVO" + nombre de la vista actual, toggle de tema, Noticias y notificaciones, usuario (rol + nombre + avatar).
- **Contenido**: fondo `#f1f5f9`, cabecera de página en tarjeta blanca (caja de logo 48 px brand-900 con icono, eyebrow, título, descripción; a la derecha hora y fecha).

Menú de administrador:
- Principal: Control de Asistencia, Anuncios, Reporte Diario, Estadísticas, Ranking de Empleados.
- Gestión: Gestión de Empleados, Equipos, Justificaciones, Gestión de Tareas, Comisiones y Bonos, Formularios RRHH, Gestión de Baños, Gestión de Tiempos, **Ventas** (nuevo).
- Documentos: Exportar Reportes, Documentos y Archivos, Recibos de Honorarios, Facturación de pago.

## 6. Componentes

**Tarjeta KPI** — blanco, radio 6, sombra lg. Etiqueta en mayúsculas 14 px, icono en caja de 32 px con tinte del color semántico, valor grande, tendencia con flecha (verde = bueno, rojo = malo, gris = igual).

**Botón primario (pill)** — alto 36–40 px, fondo brand-900, texto blanco 12 px 900 MAYÚSCULAS, icono 14 px, radio 999. **Secundario**: blanco, borde `#e2e8f0`, texto `#475569`. **Peligro**: `#dc2626` texto blanco.

**Botón de acción de fila** — 36 px, radio 12, icono blanco sobre el color semántico (azul ver, ámbar editar, morado ver historial, verde descargar, rojo eliminar); al hover el color se intensifica. Usa las clases `accion-azul`, `accion-ambar`, `accion-morado`, `accion-verde` y `accion-rojo` de `globals.css`.

**Input / select** — alto 40 px, radio 12, borde `#e2e8f0`, texto 12 px 700, etiqueta superior 10 px 900 MAYÚSCULAS `#64748b`; icono de lupa o chevron integrado.

**Tabla** — encabezado `#f8fafc` con borde inferior; filas con borde `#f1f5f9` y hover tenue de brand-900 al 3 %; columna de acciones fija a la derecha con sombra lateral. Filas pueden tintarse por estado (verde/ámbar/rojo muy claro) en listados operativos. Tablas densas usan texto de 11 px y celdas con 8 px de padding horizontal.

**Badge de estado** — pill, 10 px 700, icono 12 px opcional, color semántico al 10 % + borde al 20 %.

**Avatar** — círculo 36–40 px, fondo brand-900, iniciales blancas 11–12 px 700 (fallback cuando no hay foto).

**Paginación** — pie de tarjeta con borde superior: "Mostrando 1-6 de 48" a la izquierda; a la derecha botones cuadrados de 32 px (anterior / siguiente) y "Página X de Y".

**Tarjeta de lista (gestión)** — radio 24, cabecera con eyebrow en brand-600, título 20 px MAYÚSCULAS y descripción 14 px; tabla debajo.

**Gráfico de área + dona** — línea de 2 px por serie con relleno degradado, rejilla horizontal `#e2e8f0`, ejes 9 px 700 `#94a3b8`; dona con radio interior ≈ 68 % y total centrado ("48 empleados").

**Login** — pantalla dividida: foto de oficina a la izquierda (65 %) y panel blanco a la derecha con borde en curva "S"; formulario de 448 px centrado: logo, "INICIO DE SESIÓN" 30 px 700, subtítulo muted, campos USUARIO y CONTRASEÑA (alto 48, radio 6), botón azul `#0056b3` de ancho completo, enlace de registro, iconos de redes (Facebook, Instagram, TikTok) en slate-400 y copyright 10 px.

## 7. Vistas de referencia

1. **Dashboard admin** — cabecera con reloj, 4 KPIs (Empleados activos, Asistencia, Tardanzas, Ausentes), gráfico de asistencia con dona, Registros recientes, Top 5 del mes, 4 accesos rápidos.
2. **Ventas → Asesores** — tarjeta de lista con columnas Nombre (avatar), Cantidad de clientes (icono usuario + número) y Acciones (botones **Tabla** y **Base**), paginación al pie.
3. **Ventas → Listado general (por asesor)** — vista aparte a la que lleva el botón *Tabla*: botón "Volver a asesores", cabecera con el asesor seleccionado, botones Crear nuevo / Actualizar / Exportar, filtros (tipo de fecha, rango de fechas, supervisor, agentes, estado), "Mostrar N registros", buscador y tabla de 14 columnas (ID, fechas, supervisor, agente, estado, última nota, comentarios, teleoperador, comercial, fecha de recupero, documento, cliente, nacimiento) con filas tintadas por estado.

## 8. Reglas

**Hacer**
- Usar brand-900 como único color de acento; el resto del color es semántico.
- Títulos y etiquetas en MAYÚSCULAS con tracking; cuerpo en mayúsculas/minúsculas normales.
- Mantener bordes de 1 px y sombras suaves; radios coherentes según el tipo de tarjeta.
- Diseñar siempre en modo claro y oscuro.
- Mostrar estados con color + texto (+ icono), nunca solo con color.

**Evitar**
- Degradados fuertes, sombras pesadas o más de un color de acento por pantalla.
- Fuentes distintas de Inter.
- Tablas sin paginación ni estados vacíos ("Sin actividad reciente" + texto de ayuda).
- Texto por debajo de 9 px.
