# Integración de Gestión de Baños en Panel de Control

## 📋 Resumen de Cambios

Se han completado todas las integraciones requeridas para que empleados y supervisores puedan:
1. ✅ Acceder a un modal de selección de baños desde el botón "Ir al Baño"
2. ✅ Seleccionar un baño disponible (card vertical rectangular)
3. ✅ Registrar automáticamente el tiempo de uso
4. ✅ Ver historial de uso en el panel de control

---

## 🔧 Archivos Modificados

### 1. **layout.constants.ts** (ACTUALIZADO)
- **Cambio**: "Gestión de Baños" ahora solo visible para admin en sidebar
- **Antes**: Visible para admin, supervisor y empleado
- **Ahora**: Solo admin puede acceder a `/banos` desde sidebar
- **Por qué**: Empleado/Supervisor acceden vía modal dentro del panel

### 2. **EmpleadoDashboard.tsx** (ACTUALIZADO)
- ✅ Importa `BanosModal`, `useBanoTimer`, `banosMock`
- ✅ Botón "Ir al Baño" ahora abre modal en lugar de cambiar estado
- ✅ Integra contador de tiempo con `useBanoTimer()`
- ✅ Muestra "Registro de Uso de Baños" con historial
- ✅ Guarda automáticamente: baño, hora entrada, hora salida, duración

---

## 📦 Archivos Nuevos Creados

### 1. **BanosModal.tsx** (Nuevo)
```typescript
// Componente Dialog que muestra grid de baños
- Grid responsivo (1-2 columnas)
- Usa BanoCard internamente
- Al seleccionar baño: inicia usoBanoTimer() y cierra modal
- Solo muestra baños desocupados de manera clara
```

**Props:**
```typescript
interface BanosModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  banos: Bano[];
  currentUserName?: string;
  onBanoSelected?: (bano: Bano) => void;
}
```

### 2. **useBanoTimer.ts** (Nuevo Hook)
```typescript
// Hook para manejar cronómetro de uso de baño
const {
  isInBano,                    // bool: ¿está en baño?
  activeBano,                  // BanoUsageRecord | null
  duracion,                    // número en segundos
  formatDuracion,              // string formateado "HH:MM:SS"
  startBanoUsage(),            // Inicia cronómetro
  endBanoUsage(),              // Detiene y guarda
  getAllRecords(),             // Obtiene historial
  formatTime()                 // Función auxiliar
} = useBanoTimer()
```

**Características:**
- Cronómetro en tiempo real
- Persiste en localStorage: `majo_bano_usage_records`
- Guarda: banoId, banoNombre, usuario, hora entrada, hora salida, duración
- Recupera datos al recargar página

**Estructura de Registro:**
```typescript
interface BanoUsageRecord {
  id: string;                  // BANO-{timestamp}
  banoId: string;              // BAN-001
  banoNombre: string;          // "Baño Planta Baja - Varones"
  usuario: string;             // "Juan Pérez"
  horaEntrada: string;         // "10:30:45 AM"
  horaSalida?: string;         // "10:38:12 AM"
  duracion?: number;           // 427 (segundos)
  timestamp: number;           // Date.now()
}
```

---

## 🎯 Flujo de Interacción (Empleado)

### Paso 1: Ver Panel
```
EmpleadoDashboard carga
└─ Botón "Ir al Baño" disponible si está en estado WORKING
```

### Paso 2: Abrir Modal
```
Click "Ir al Baño"
└─ BanosModal abre
   ├─ Grid con 2 columnas
   ├─ Muestra todos los baños (ocupado/desocupado/mantenimiento)
   └─ Cards rectangulares verticales
```

### Paso 3: Seleccionar Baño
```
Click en baño desocupado
└─ handleBanoSelected() ejecuta:
   ├─ startBanoUsage(banoId, nombre, usuario)
   ├─ setShiftState('BATH')
   ├─ Agrega a historial de timestamps
   ├─ Baño cambia a "ocupado"
   └─ Modal cierra
```

### Paso 4: Usando Baño
```
Mientras isInBano === true:
├─ Botón "Ir al Baño" dice "Retornar"
├─ Muestra cronómetro en tiempo real (HH:MM:SS)
├─ Está animado (animate-pulse)
└─ Usuario en card actualiza a su nombre
```

### Paso 5: Retornar
```
Click "Retornar"
└─ handleRetornarBano() ejecuta:
   ├─ endBanoUsage() guarda registro completo
   ├─ setBanoRecords([...prev, record])
   ├─ setShiftState('WORKING')
   ├─ Agrega a historial: "Retorno Baño"
   └─ Cronómetro se detiene
```

### Paso 6: Ver Historial
```
Nueva card "Registro de Uso de Baños" muestra:
├─ Nombre baño: "Baño Planta Baja - Varones"
├─ Entrada: 10:30:45
├─ Salida: 10:38:12
└─ Duración: 7m 27s
```

---

## 🎨 Interfaz de Baños Modal

### Cards Verticales Rectangulares
```
┌─────────────────────────────┐
│                             │
│   [IMAGEN: 130px alto]      │
│                             │
├─────────────────────────────┤
│ Baño Planta Baja - Varones  │ ← Nombre
│ Planta: 0  Capacidad: 2     │ ← Info
├─────────────────────────────┤
│ [ESTADO: BADGE]             │ ← Verde/Rojo/Gris
│ "Desocupado"                │
├─────────────────────────────┤
│ "Ocupado por: Leonardo Ríos"│ ← Si ocupado
├─────────────────────────────┤
│ [BOTÓN: IR AL BAÑO]         │ ← Verde si desocupado
│     O                       │
│ [BOTÓN: OCUPADO] (disabled) │ ← Gris si ocupado
└─────────────────────────────┘
```

**Grid Responsivo:**
- Mobile (1 col)
- Tablet (2 cols)
- Desktop (2 cols en modal)

---

## 🔐 Control de Acceso por Rol

| Característica | Empleado | Supervisor | Admin |
|---|---|---|---|
| Ver baños en sidebar | ❌ | ❌ | ✅ |
| Acceder a /banos | ❌ | ❌ | ✅ |
| Abrir modal desde panel | ✅ | ✅ | ✅ |
| Ocupar baño | ✅ | ✅ | ✅ |
| Crear baño | ❌ | ❌ | ✅ |
| Panel de control | ✅ | ✅ | ✅ |
| Historial uso baño | ✅ | ✅ | ✅ |

---

## 💾 Persistencia de Datos

### localStorage Keys:
```
majo_active_bano              ← Registro activo mientras está en baño
majo_bano_usage_records       ← Historial completo de usos
```

### Flujo de Guardado:
```
1. startBanoUsage()
   └─ localStorage.setItem("majo_active_bano", {...})

2. endBanoUsage()
   ├─ Añade registro a "majo_bano_usage_records"
   ├─ Guarda con: horaEntrada, horaSalida, duración
   └─ Limpia "majo_active_bano"

3. Al recargar página
   ├─ useBanoTimer() lee localStorage
   ├─ Recupera estado anterior
   └─ Continúa cronómetro si aún estaba activo
```

---

## 🧪 Cómo Probar

### Prueba 1: Modal se Abre
1. Login como empleado
2. Ve a `/menu_principal`
3. Click "Ir al Baño"
4. ✅ Modal abre con grid de baños

### Prueba 2: Seleccionar Baño
1. En modal, selecciona baño desocupado
2. ✅ Modal cierra
3. ✅ Botón cambia a "Retornar"
4. ✅ Cronómetro cuenta segundos

### Prueba 3: Historial de Registros
1. Click "Retornar" después de 10 segundos
2. ✅ Nueva card "Registro de Uso" aparece
3. ✅ Muestra: baño, entrada, salida, duración (10s)

### Prueba 4: Persistencia
1. En baño (cronómetro activo)
2. Recarga página F5
3. ✅ Cronómetro sigue corriendo
4. ✅ Datos se mantienen

### Prueba 5: Acceso por Rol
- **Admin**: Puede ver `/banos` en sidebar + modal en panel
- **Supervisor**: Solo modal en panel (no en sidebar)
- **Empleado**: Solo modal en panel (no en sidebar)

---

## 📊 Estadísticas Guardadas

Cada registro de uso incluye:
```javascript
{
  id: "BANO-1718449845123",
  banoId: "BAN-001",
  banoNombre: "Baño Planta Baja - Varones",
  usuario: "Juan Pérez",
  horaEntrada: "2:30:45 PM",
  horaSalida: "2:38:12 PM",
  duracion: 427,           // segundos
  timestamp: 1718449845123
}
```

Puedes usar `useBanoTimer().getAllRecords()` para:
- Generar reportes
- Estadísticas de uso
- Control de productividad
- Integraciones futuras

---

## 🚀 Próximas Mejoras

### Fase 2 (Futuro)
- [ ] Persistencia en base de datos backend
- [ ] Reportes de uso por empleado
- [ ] Gráficos de estadísticas
- [ ] Notificaciones por email (límite de tiempo)
- [ ] WebSockets para actualizaciones en tiempo real

### Integración Backend
```typescript
// Guardar registro en BD
POST /api/banos/registro
{
  banoId: string;
  usuario: string;
  horaEntrada: string;
  horaSalida: string;
  duracion: number;
}
```

---

## ✅ Checklist de Implementación

- [x] Actualizar sidebar (solo admin)
- [x] Crear BanosModal.tsx
- [x] Crear useBanoTimer.ts
- [x] Integrar en EmpleadoDashboard
- [x] Cards rectangulares verticales
- [x] Cronómetro en tiempo real
- [x] Historial de registros
- [x] localStorage persistencia
- [x] Control de acceso por rol
- [x] Modo claro/oscuro

---

## 📞 Notas Técnicas

**¿Por qué Modal en lugar de Sidebar?**
- Modal proporciona contexto inmediato
- No ocupa espacio del sidebar
- Mejor para flujo: Panel → Baño → Retorno
- Usuario no se pierde de su panel mientras elige baño

**¿Por qué localStorage?**
- Rápido y local
- Funciona sin backend
- Persistencia entre recargas
- Para producción: migrar a BD

**¿Por qué useBanoTimer separado?**
- Reutilizable en otros módulos
- Lógica separada de componentes
- Fácil de testear
- Limpio y modular

---

¡Implementación completada! 🎉
