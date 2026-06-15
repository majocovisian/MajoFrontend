# Estructura Completa del Módulo de Baños

```
MajoFrontend/
│
├── src/
│   ├── types/
│   │   └── bano.types.ts                    ← Tipos TypeScript
│   │
│   ├── mocks/
│   │   └── banos.mock.ts                    ← Datos de prueba
│   │
│   ├── features/
│   │   └── baños/                           ← MÓDULO PRINCIPAL
│   │       ├── hooks/
│   │       │   ├── useBanosManager.ts       ← Hook de estado
│   │       │   └── index.ts                 ← Exports
│   │       ├── components/
│   │       │   ├── BanoCard.tsx             ← Card individual
│   │       │   ├── CrearBanoModal.tsx       ← Modal para crear
│   │       │   ├── BanosContainer.tsx       ← Contenedor principal
│   │       │   └── index.ts                 ← Exports
│   │       ├── index.ts                     ← Exports principales
│   │       └── README.md                    ← Documentación
│   │
│   ├── app/
│   │   └── (dashboard)/
│   │       └── baños/
│   │           └── page.tsx                 ← Página de baños (/banos)
│   │
│   └── features/layout/
│       └── constants/
│           └── layout.constants.ts          ← ✏️ ACTUALIZADO con "Gestión de Baños"
│
└── IMPLEMENTATION_GUIDE_BANOS.md            ← Este archivo
```

## Archivos Creados (Total: 11)

### Tipos & Mocks (2 archivos)
1. `src/types/bano.types.ts` - Interfaces TypeScript
2. `src/mocks/banos.mock.ts` - Datos iniciales

### Componentes (4 archivos)
3. `src/features/baños/components/BanoCard.tsx` - Card de baño
4. `src/features/baños/components/CrearBanoModal.tsx` - Modal crear
5. `src/features/baños/components/BanosContainer.tsx` - Contenedor
6. `src/features/baños/components/index.ts` - Exports

### Hooks (2 archivos)
7. `src/features/baños/hooks/useBanosManager.ts` - Lógica de estado
8. `src/features/baños/hooks/index.ts` - Exports

### Archivos Principales (2 archivos)
9. `src/features/baños/index.ts` - Exports del módulo
10. `src/features/baños/README.md` - Documentación técnica
11. `src/app/(dashboard)/baños/page.tsx` - Página Next.js

### Archivos Actualizados (1 archivo)
12. `src/features/layout/constants/layout.constants.ts` - Agregado item al sidebar

---

## 🎯 Qué Hace Cada Componente

### BanoCard.tsx
- ✅ Muestra imagen, nombre y estado del baño
- ✅ Badge con icono según estado
- ✅ Botones dinámicos según rol
- ✅ Estilos condicionales (rojo/verde/gris)
- ✅ Muestra usuario actual si está ocupado

**Ejemplo de Uso:**
```typescript
<BanoCard
  bano={misBanos[0]}
  role="empleado"
  currentUserName="Juan Pérez"
  onOcupar={(id, nombre) => console.log('Ocupar', id, nombre)}
  onLiberar={(id) => console.log('Liberar', id)}
/>
```

### CrearBanoModal.tsx
- ✅ Dialog/Modal con formulario
- ✅ Solo visible si `role === "admin"`
- ✅ Campos: Nombre, Piso, Capacidad, URL imagen
- ✅ Validación de campos requeridos
- ✅ Notificación al crear

### BanosContainer.tsx
- ✅ Grid responsive (1→3 columnas)
- ✅ Integración con useLayoutSession (obtiene rol y usuario)
- ✅ Estadísticas en tarjetas
- ✅ Llamadas al hook useBanosManager
- ✅ Manejo de loading state

### useBanosManager.ts (Hook)
- ✅ `ocuparBano(id, usuario)` - Marca como ocupado
- ✅ `liberarBano(id)` - Marca como desocupado
- ✅ `crearBano(bano)` - Agrega nuevo baño
- ✅ `cambiarAMantenimiento(id)` - Marca como mantenimiento
- ✅ `actualizarBano(id, updates)` - Actualiza propiedades
- ✅ `cambiarEstado(id, estado, usuario)` - Cambio manual
- ✅ Notificaciones automáticas con sonner

---

## 🔌 Conexiones del Sistema

```
app/(dashboard)/baños/page.tsx
    ↓
BanosContainer.tsx
    ├─→ useLayoutSession() [obtiene rol, usuario]
    ├─→ useBanosManager() [maneja estado]
    ├─→ BanoCard × N [muestra cada baño]
    ├─→ CrearBanoModal [solo para admin]
    └─→ Estadísticas [resumen]

BanoCard.tsx (por cada baño)
    ├─→ Imagen
    ├─→ Badge con estado
    ├─→ Usuario actual (si ocupado)
    └─→ Botones según role
```

---

## 📡 Flujo de Datos

### Ocupar Baño:
```
onClick("Ir al Baño")
    ↓
ocuparBano("BAN-001", "Juan Pérez")
    ↓
Validar estado !== "mantenimiento" && !== "ocupado"
    ↓
setBanos([...con estado actualizado...])
    ↓
Mostrar BanoCard actualizada + notificación ✅
```

### Crear Baño (Admin):
```
Submit Formulario en CrearBanoModal
    ↓
onCrear(nuevoBano)
    ↓
crearBano(nuevoBano)
    ↓
setBanos([...banos, nuevoBano])
    ↓
BanosContainer re-renderiza + nueva card
    ↓
Notificación ✅ + Modal cierra
```

---

## 🎨 Paleta de Colores Usada

| Estado | Fondo | Borde | Texto |
|--------|-------|-------|-------|
| **Ocupado** | `bg-red-50` `dark:bg-red-950/20` | `border-red-200` `dark:border-red-900/50` | `text-red-700` `dark:text-red-400` |
| **Desocupado** | `bg-green-50` `dark:bg-green-950/20` | `border-green-200` `dark:border-green-900/50` | `text-green-700` `dark:text-green-400` |
| **Mantenimiento** | `bg-gray-100` `dark:bg-gray-800/50` | `border-gray-300` `dark:border-gray-700` | `text-gray-600` `dark:text-gray-400` |

---

## 🔄 Estados Posibles

```typescript
type EstadoBano = "ocupado" | "desocupado" | "mantenimiento";
```

### Transiciones Permitidas:

```
desocupado ──ocuparBano──→ ocupado
     ↓                        ↓
     └─←──liberarBano─←───────┘

cualquier estado ──cambiarAMantenimiento──→ mantenimiento
  mantenimiento ──liberarBano──→ desocupado
```

---

## 🧪 Datos Mock Iniciales

```javascript
[
  {
    id: "BAN-001",
    nombre: "Baño Planta Baja - Varones",
    estado: "desocupado",
    usuarioActual: null,
    imagenUrl: "/images/bano-1.jpg",
    piso: 0,
    capacidad: 2,
  },
  {
    id: "BAN-002",
    nombre: "Baño Planta Baja - Mujeres",
    estado: "desocupado",
    usuarioActual: null,
    imagenUrl: "/images/bano-2.jpg",
    piso: 0,
    capacidad: 2,
  },
  {
    id: "BAN-003",
    nombre: "Baño Planta Alta - Varones",
    estado: "ocupado",
    usuarioActual: "Leonardo Ríos", // ← Ejemplo de baño ocupado
    imagenUrl: "/images/bano-3.jpg",
    piso: 1,
    capacidad: 2,
  },
  {
    id: "BAN-004",
    nombre: "Baño Planta Alta - Mujeres",
    estado: "mantenimiento",
    usuarioActual: null,
    imagenUrl: "/images/bano-4.jpg",
    piso: 1,
    capacidad: 2,
  },
]
```

---

## 🚀 Inicio Rápido

1. **Inicio la app:**
   ```bash
   npm run dev
   # o
   pnpm dev
   ```

2. **Login como diferentes roles:**
   - Admin: acceso completo
   - Supervisor: puede liberar y mantenimiento
   - Empleado: solo ocupar/liberar

3. **Navega a `/banos`** desde el sidebar

4. **Interactúa:**
   - Empleado: Click "Ir al Baño" → Nombre registrado
   - Admin: Click "Crear Nuevo Baño" → Modal

---

## 📊 Componentes shadcn/ui Usados

- `Card` - Tarjeta de baño
- `Badge` - Estado visual
- `Button` - Botones de interacción
- `Dialog` - Modal para crear
- `Input` - Campo texto
- `Label` - Etiquetas de formulario
- `Select` - Selector de opciones
- `Avatar` - Foto de perfil (en navbar)

Todos ya están instalados en tu proyecto.

---

## 🔗 Rutas Relacionadas

```
/menu_principal      ← Control de Asistencia (Principal)
/noticias           ← Comunicaciones
/tareas             ← Gestión de Tareas
/ranking            ← Ranking de Empleados
/banos              ← ⭐ NUEVA: Gestión de Baños
/perfil             ← Perfil de Usuario
/chat               ← Chat Interno
```

---

## 💾 Integración con Backend (Futuro)

Cuando quieras persistencia en BD, reemplaza en `BanosContainer.tsx`:

```typescript
// Cambiar esto:
const { banos, ocuparBano, ... } = useBanosManager(banosMock);

// Por esto:
const [banos, setBanos] = useState<Bano[]>([]);
useEffect(() => {
  // Fetch desde tu API
  fetch('/api/banos').then(r => r.json()).then(setBanos);
}, []);

// Y actualizar las funciones para llamar a tu API
const ocuparBano = async (id: string, usuario: string) => {
  await fetch(`/api/banos/${id}`, {
    method: 'PATCH',
    body: JSON.stringify({ estado: 'ocupado', usuarioActual: usuario })
  });
};
```

---

¡Listo! Tu módulo de Gestión de Baños está completamente funcional y listo para usar. 🎉
