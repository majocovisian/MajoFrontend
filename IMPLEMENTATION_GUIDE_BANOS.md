# Guía de Implementación - Módulo de Gestión de Baños

## ✅ Resumen de Implementación

Se ha completado exitosamente la implementación del **Módulo de Gestión de Baños** para tu proyecto Next.js con TypeScript y Tailwind CSS.

## 📁 Archivos Creados

### Tipos
- **`src/types/bano.types.ts`** - Definiciones TypeScript
  - `EstadoBano` - Tipo para estados (ocupado | desocupado | mantenimiento)
  - `Bano` - Interfaz completa del baño
  - DTOs para creación y actualización

### Mocks
- **`src/mocks/banos.mock.ts`** - Datos de prueba
  - 4 baños predefinidos listos para usar

### Features
- **`src/features/baños/hooks/useBanosManager.ts`** - Hook React personalizado
  - Manejo completo de estado de baños
  - Métodos: `ocuparBano()`, `liberarBano()`, `crearBano()`, etc.
  
- **`src/features/baños/components/BanoCard.tsx`** - Componente Card
  - Muestra estado visual con estilos condicionales
  - Botones dinámicos según rol
  - Soporte para imágenes
  
- **`src/features/baños/components/CrearBanoModal.tsx`** - Modal de creación
  - Solo visible para administradores
  - Formulario completo con validación
  
- **`src/features/baños/components/BanosContainer.tsx`** - Contenedor principal
  - Grid responsive de baños
  - Estadísticas en tiempo real
  - Integración con sistema de roles
  
- **`src/features/baños/README.md`** - Documentación completa
- **`src/features/baños/index.ts`** - Exports principales
- **`src/features/baños/components/index.ts`** - Exports de componentes
- **`src/features/baños/hooks/index.ts`** - Exports de hooks

### Vista
- **`src/app/(dashboard)/baños/page.tsx`** - Página de baños
  - Ruta: `/banos`
  - Usa `BanosContainer`

### Actualizaciones
- **`src/features/layout/constants/layout.constants.ts`** - Actualizado
  - ✅ Agregado icono `Droplets` de lucide-react
  - ✅ Agregado item "Gestión de Baños" al sidebar
  - ✅ Configurado para todos los roles (admin, supervisor, empleado)

## 🎯 Características Implementadas

### 1. Gestión de Estados ✅
- **Ocupado**: El baño muestra quién lo ocupa
- **Desocupado**: Disponible para usar
- **Mantenimiento**: No disponible

### 2. Control de Accesos por Rol ✅

**Empleado:**
- Ver estado de baños
- Ocupar baño disponible → Registra su nombre
- Liberar baño cuando sale
- Notificación si intenta ocupar uno ocupado

**Supervisor:**
- Ver estado de baños
- Liberar baños ocupados
- Marcar como mantenimiento

**Administrador:**
- Todas las funciones de Supervisor
- Crear nuevos baños (Modal con formulario)
- Editar información (extensible)

### 3. Notificaciones en Tiempo Real ✅
Usa `sonner` para mostrar alertas:
- ✅ "¡Ya puedes usar el baño!" (ocupar exitoso)
- ❌ "El baño está ocupado por..." (intento de ocupar)
- ❌ "El baño está en mantenimiento" (indisponible)
- ✅ "Baño liberado correctamente" (liberar exitoso)
- ✅ "Baño creado exitosamente" (crear exitoso)

### 4. Interfaz Responsive ✅
- Grid adaptable (1 col móvil → 3 cols desktop)
- Tarjetas con estilos condicionales
- Tema claro/oscuro soportado
- Imágenes con fallback

### 5. Estadísticas ✅
Dashboard con:
- Total de baños
- Desocupados disponibles
- Actualmente ocupados
- En mantenimiento

## 🚀 Cómo Usar

### Opción 1: Acceder desde el Sidebar
1. Inicia la aplicación
2. Verás "Gestión de Baños" en el sidebar (icono de gotas)
3. Haz clic para ir a `/banos`

### Opción 2: Navegación Directa
```
http://localhost:3000/banos
```

### Opción 3: Programáticamente
```typescript
import { BanosContainer } from "@/features/baños";

export default function MiPagina() {
  return <BanosContainer />;
}
```

## 📊 Flujo de Interacción

### Empleado Queriendo Usar Baño:
```
1. Ve baño desocupado (verde)
2. Click en "Ir al Baño"
3. ✅ Notificación de éxito
4. Su nombre aparece en la tarjeta
5. Click en "Liberar Baño" cuando termina
```

### Empleado Viendo Baño Ocupado:
```
1. Ve baño ocupado (rojo) con nombre de usuario
2. Click en "Ir al Baño"
3. ❌ Notificación: "El baño está ocupado por Leonardo Ríos"
```

### Admin Creando Baño:
```
1. Click en "Crear Nuevo Baño"
2. Llena formulario:
   - Nombre
   - Piso
   - Capacidad
   - URL de imagen
3. Click "Crear"
4. ✅ Nuevo baño aparece en grid
```

## 🎨 Estilos y Temas

Los colores se adaptan automáticamente según el estado:

| Estado | Color | Icono | Bg | Borde |
|--------|-------|-------|-----|-------|
| Ocupado | Rojo | 🚫 | `bg-red-50` | `border-red-200` |
| Desocupado | Verde | ✅ | `bg-green-50` | `border-green-200` |
| Mantenimiento | Gris | 🔧 | `bg-gray-100` | `border-gray-300` |

Soporta tema claro y oscuro con clases `dark:`.

## 🔧 Hook: useBanosManager

Uso avanzado en tus propios componentes:

```typescript
import { useBanosManager } from "@/features/baños/hooks";
import { banosMock } from "@/mocks/banos.mock";

function MiComponente() {
  const { banos, ocuparBano, liberarBano } = useBanosManager(banosMock);
  
  return (
    <div>
      {banos.map(bano => (
        <div key={bano.id}>
          <h3>{bano.nombre}</h3>
          <p>Estado: {bano.estado}</p>
          {bano.estado === "ocupado" && (
            <p>Ocupado por: {bano.usuarioActual}</p>
          )}
        </div>
      ))}
    </div>
  );
}
```

## 📱 Datos Mock

**4 Baños Predefinidos:**

1. **BAN-001** - Baño Planta Baja - Varones
   - Estado: Desocupado ✅
   - Piso: 0
   - Capacidad: 2

2. **BAN-002** - Baño Planta Baja - Mujeres
   - Estado: Desocupado ✅
   - Piso: 0
   - Capacidad: 2

3. **BAN-003** - Baño Planta Alta - Varones
   - Estado: Ocupado por Leonardo Ríos 🚫
   - Piso: 1
   - Capacidad: 2

4. **BAN-004** - Baño Planta Alta - Mujeres
   - Estado: Mantenimiento 🔧
   - Piso: 1
   - Capacidad: 2

## 🔗 Rutas Relacionadas

- `/menu_principal` - Control de Asistencia
- `/noticias` - Comunicaciones
- `/tareas` - Gestión de Tareas
- `/perfil` - Perfil de Usuario
- `/banos` - ⭐ **Gestión de Baños** (NUEVA)

## 💡 Próximas Mejoras (Opcionales)

- [ ] Guardar estado en backend/base de datos
- [ ] Historial de uso por empleado
- [ ] Reportes de limpieza
- [ ] WebSockets para actualizaciones en tiempo real
- [ ] QR codes para acceso rápido
- [ ] Email notifications
- [ ] Reservas programadas

## ❓ Troubleshooting

### "Gestión de Baños no aparece en sidebar"
**Solución:** Verifica que estés logueado y que tu rol sea admin, supervisor o empleado.

### Imágenes no cargan
**Solución:** Coloca imágenes en `public/images/` o proporciona URLs válidas.

### Notificaciones no se ven
**Solución:** Asegúrate que `sonner` está correctamente instalado (ya está en package.json).

### Los cambios de estado no persisten al recargar
**Nota:** Por ahora usa mock/useState. Para persistencia, necesitarás backend.

## 📞 Soporte

Para modificaciones o agregar funcionalidades:
1. Revisa la documentación en `src/features/baños/README.md`
2. Modifica los types en `src/types/bano.types.ts`
3. Actualiza el hook `useBanosManager` si necesitas nueva lógica
4. Personaliza estilos en los componentes
