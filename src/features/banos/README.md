# Módulo de Gestión de Baños

Un módulo completo para gestionar baños en la aplicación con estados en tiempo real, control de accesos por rol y notificaciones.

## Características

- 🚽 **Gestión de Estados**: Ocupado, Desocupado, Mantenimiento
- 👥 **Control de Roles**: Diferentes funcionalidades según el rol del usuario
- 🔔 **Notificaciones en Tiempo Real**: Alertas con Sonner Toast
- 📊 **Estadísticas**: Dashboard con resumen de estados
- ✏️ **Crear Baños**: Los administradores pueden crear nuevos baños
- 🎨 **Interfaz Responsive**: Se adapta a todos los tamaños de pantalla

## Estructura de Carpetas

```
src/features/baños/
├── components/
│   ├── BanoCard.tsx          # Card individual de baño
│   ├── BanosContainer.tsx    # Contenedor principal con grid
│   ├── CrearBanoModal.tsx    # Modal para crear baños (Admin)
│   └── index.ts              # Exports
├── hooks/
│   ├── useBanosManager.ts    # Hook para manejar estado de baños
│   └── index.ts              # Exports
└── README.md                 # Este archivo
```

## Tipos

```typescript
type EstadoBano = "ocupado" | "desocupado" | "mantenimiento";

interface Bano {
  id: string;
  nombre: string;
  estado: EstadoBano;
  usuarioActual: string | null;
  imagenUrl: string;
  piso?: number;
  capacidad?: number;
  ultimaLimpieza?: string;
  proximaLimpieza?: string;
}
```

## Uso

### Importar el componente principal

```typescript
import { BanosContainer } from "@/features/baños/components";

export default function BanosPage() {
  return <BanosContainer />;
}
```

### Usar el hook directamente

```typescript
import { useBanosManager } from "@/features/baños/hooks";
import { banosMock } from "@/mocks/banos.mock";

function MiComponente() {
  const {
    banos,
    ocuparBano,
    liberarBano,
    crearBano,
    cambiarAMantenimiento,
  } = useBanosManager(banosMock);

  // Usar los métodos
  const handleOcupar = () => {
    ocuparBano("BAN-001", "Juan Pérez");
  };

  return (
    // Tu JSX aquí
  );
}
```

## Funcionalidades por Rol

### Empleado
- ✅ Ver estado de baños
- ✅ Ocupar baño disponible (registra su nombre)
- ✅ Liberar baño cuando sale
- ❌ Crear baños
- ❌ Cambiar a mantenimiento

### Supervisor
- ✅ Ver estado de baños
- ✅ Liberar baños ocupados
- ✅ Marcar baño como mantenimiento
- ❌ Crear baños
- ❌ Ocupar baños

### Administrador
- ✅ Ver estado de baños
- ✅ Crear nuevos baños (Modal)
- ✅ Liberar baños ocupados
- ✅ Marcar baño como mantenimiento
- ✅ Editar información de baños

## Hook: useBanosManager

### Métodos Disponibles

#### `ocuparBano(banoId: string, nombreUsuario: string): boolean`
Cambia el estado del baño a "ocupado" y registra el usuario.

```typescript
const success = ocuparBano("BAN-001", "Juan");
if (success) {
  console.log("Baño ocupado exitosamente");
}
```

#### `liberarBano(banoId: string): boolean`
Cambia el estado del baño a "desocupado".

```typescript
const success = liberarBano("BAN-001");
```

#### `crearBano(nuevoBano: Bano): void`
Crea un nuevo baño.

```typescript
crearBano({
  id: "BAN-005",
  nombre: "Baño Nuevo",
  estado: "desocupado",
  usuarioActual: null,
  imagenUrl: "/images/bano.jpg",
  piso: 2,
  capacidad: 2,
});
```

#### `cambiarAMantenimiento(banoId: string): boolean`
Marca un baño como en mantenimiento.

```typescript
cambiarAMantenimiento("BAN-001");
```

#### `cambiarEstado(banoId: string, nuevoEstado: EstadoBano, usuarioActual?: string): void`
Cambia el estado manualmente.

## Componentes

### BanoCard

Muestra una tarjeta individual del baño con su estado y botones de interacción.

**Props:**
- `bano: Bano` - Objeto del baño
- `role: LayoutRole` - Rol del usuario (admin, supervisor, empleado)
- `currentUserName?: string` - Nombre del usuario actual
- `onOcupar?: (banoId: string, userName: string) => void` - Callback al ocupar
- `onLiberar?: (banoId: string) => void` - Callback al liberar
- `onMaintenance?: (banoId: string) => void` - Callback para mantenimiento
- `onEdit?: (banoId: string) => void` - Callback para editar

### BanosContainer

Contenedor principal que maneja la lógica y la grid de baños.

### CrearBanoModal

Modal para crear nuevos baños (solo visible para administradores).

## Estilos Condicionales

Los estilos se adaptan según el estado:

- **Ocupado**: Fondo rojo (`bg-red-50`), borde rojo (`border-red-200`)
- **Desocupado**: Fondo verde (`bg-green-50`), borde verde (`border-green-200`)
- **Mantenimiento**: Fondo gris (`bg-gray-100`), borde gris (`border-gray-300`)

## Notificaciones

El módulo usa `sonner` para mostrar notificaciones:

- ✅ "¡Ya puedes usar el baño!" - Cuando se ocupa un baño disponible
- ❌ "El baño está ocupado por..." - Cuando intenta ocupar uno ocupado
- ❌ "El baño está en mantenimiento" - Cuando intenta ocupar uno en mantenimiento
- ✅ "Baño liberado correctamente" - Al liberar
- ✅ "Baño creado exitosamente" - Al crear nuevo

## Integración con Layout

El módulo está integrado en el sidebar de la aplicación. Se agregó la ruta `/banos` a las constantes de navegación:

```typescript
{
  icon: Droplets,
  label: "Gestión de Baños",
  href: "/banos",
  roles: ["admin", "supervisor", "empleado"],
}
```

## Datos Mock

Los datos de prueba se encuentran en `src/mocks/banos.mock.ts` con 4 baños predefinidos:

1. **BAN-001**: Baño Planta Baja - Varones (desocupado)
2. **BAN-002**: Baño Planta Baja - Mujeres (desocupado)
3. **BAN-003**: Baño Planta Alta - Varones (ocupado por Leonardo Ríos)
4. **BAN-004**: Baño Planta Alta - Mujeres (en mantenimiento)

## Próximas Mejoras

- [ ] Implementar persistencia en base de datos (Backend)
- [ ] Agregar edición de baños para administradores
- [ ] Agregar historial de uso
- [ ] Sistema de reportes de limpieza
- [ ] Integración con WebSockets para actualizaciones en tiempo real
- [ ] QR para acceso rápido a baños
- [ ] Sistema de notificación por correo

## Requisitos

- React 19.2.4+
- TypeScript 5+
- Tailwind CSS 4+
- shadcn/ui components
- Sonner (para notificaciones)
