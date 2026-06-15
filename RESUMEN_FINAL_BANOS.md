# ✅ Implementación Completa: Gestión de Baños en Panel de Control

## 🎯 Objetivo Alcanzado

Se ha implementado un sistema completo de **Gestión de Baños integrado en el Panel de Control** que permite a empleados y supervisores:

1. ✅ Acceder a un **modal de selección de baños** desde el botón "Ir al Baño"
2. ✅ Ver **cards rectangulares verticales** con estado de cada baño
3. ✅ **Seleccionar un baño disponible** para registrar su uso
4. ✅ **Cronómetro automático** que cuenta tiempo en el baño
5. ✅ **Historial de registros** en el panel con entrada, salida y duración
6. ✅ **Persistencia en localStorage** entre recargas de página

---

## 🏗️ Arquitectura de la Solución

```
Panel de Control (EmpleadoDashboard)
│
├─ Botón "Ir al Baño" (en estado WORKING/BATH)
│  │
│  ├─ Si NO está en baño:
│  │  └─ Click → Abre BanosModal
│  │     │
│  │     ├─ BanosModal muestra Grid de Baños
│  │     │  └─ BanoCard × N (cards rectangulares verticales)
│  │     │
│  │     ├─ Al seleccionar baño desocupado:
│  │     │  ├─ useBanoTimer.startBanoUsage()
│  │     │  ├─ Cierra modal
│  │     │  └─ Actualiza botón a "Retornar"
│  │     │
│  │     └─ Inicia cronómetro en tiempo real
│  │
│  └─ Si está en baño:
│     └─ Click "Retornar" → useBanoTimer.endBanoUsage()
│        ├─ Guarda registro con duración total
│        ├─ Actualiza Historial
│        └─ Vuelve a estado "Retornar"
│
├─ Historial de Timestamps (original)
│  └─ Muestra entrada, salida, breaks, lunch, baño, retorno
│
└─ Nuevo: Registro de Uso de Baños
   └─ Muestra historial de baños: [entrada] [salida] [duración]
```

---

## 📁 Archivos Modificados/Creados

### MODIFICADOS (2 archivos)

#### 1. `src/features/layout/constants/layout.constants.ts`
```typescript
// CAMBIO: Gestión de Baños ahora solo para admin
{
  icon: Droplets,
  label: "Gestión de Baños",
  href: "/banos",
  roles: ["admin"],  // ← Antes: ["admin", "supervisor", "empleado"]
}
```

#### 2. `src/features/dashboard/components/EmpleadoDashboard.tsx`
```typescript
// CAMBIOS:
- Importa: BanosModal, useBanoTimer, banosMock
- Estado: banosModalOpen, banoRecords
- Hook: useBanoTimer()
- Botón "Ir al Baño": onClick abre modal en lugar de cambiar estado
- Nueva función: handleBanoSelected() 
- Nueva función: handleRetornarBano()
- Nueva card: "Registro de Uso de Baños" (condicional)
```

### NUEVOS (2 archivos)

#### 1. `src/features/banos/components/BanosModal.tsx`
```typescript
// Componente Dialog que muestra:
- Grid de baños (1-2 columnas responsivo)
- BanoCard por cada baño
- Integración con useBanosManager
- onBanoSelected callback al seleccionar

Características:
- Solo para Empleado/Supervisor
- Cierra al seleccionar
- Muestra descripción clara
```

#### 2. `src/features/banos/hooks/useBanoTimer.ts`
```typescript
// Hook personalizado que proporciona:
interface UseBanoTimerReturn {
  isInBano: boolean;                    // ¿Está usando baño?
  activeBano: BanoUsageRecord | null;   // Registro activo
  duracion: number;                     // Segundos transcurridos
  formatDuracion: string;               // "HH:MM:SS"
  startBanoUsage(id, nombre, usuario);  // Inicia uso
  endBanoUsage();                       // Termina y guarda
  getAllRecords();                      // Obtiene historial
  formatTime(seconds);                  // Formatea tiempo
}

Características:
- Cronómetro en tiempo real
- Persiste en localStorage: "majo_active_bano"
- Guarda historial: "majo_bano_usage_records"
- Recupera estado al recargar página
```

---

## 🔄 Flujo de Funcionamiento

### Escenario: Empleado va al baño

```
1️⃣  ESTADO INICIAL
   Panel muestra: "Entrada" ✅ "Ir al Baño" ✅ "Break" ✅ "Almuerzo" ✅

2️⃣  HACER CLIC EN "IR AL BAÑO"
   • banosModalOpen = true
   • BanosModal abre con Grid

3️⃣  MODAL ABIERTO
   ┌──────────────────────────────┐
   │ Selecciona un Baño           │
   ├──────────────────────────────┤
   │ [Card: Baño Planta Baja-V]   │ [Card: Baño Planta Baja-M]
   │ ✅ Desocupado              │ ✅ Desocupado
   │ [BOTÓN: IR AL BAÑO]         │ [BOTÓN: IR AL BAÑO]
   │                              │
   │ [Card: Baño Planta Alta-V]   │ [Card: Baño Planta Alta-M]
   │ 🚫 Ocupado por Leonardo     │ 🔧 Mantenimiento
   │ [BOTÓN: OCUPADO]             │ [BOTÓN: MANTENIMIENTO]
   └──────────────────────────────┘

4️⃣  SELECCIONAR BAÑO
   • Click en "IR AL BAÑO" de baño desocupado
   • handleBanoSelected() ejecuta:
     - startBanoUsage("BAN-001", "Baño Planta Baja - Varones", "Juan")
     - setShiftState('BATH')
     - Agrega a historial: "Baño: Baño Planta Baja - Varones" → 10:30:45
     - BanosModal cierra (onOpenChange=false)

5️⃣  CRONÓMETRO ACTIVO
   Botón "Ir al Baño" ahora muestra:
   ┌─────────────────┐
   │   🚽 Retornar   │ ← Título cambiado
   │   00:00:47      │ ← Cronómetro corriendo
   └─────────────────┘ ← Fondo teal, animado (pulse)

   isInBano = true
   activeBano = { banoId: "BAN-001", usuario: "Juan", ... }
   formatDuracion = "00:00:47"

6️⃣  RETORNAR DEL BAÑO
   • Después de ~7 minutos, click "Retornar"
   • handleRetornarBano() ejecuta:
     - endBanoUsage() guarda registro:
       {
         id: "BANO-1718449845123",
         banoId: "BAN-001",
         banoNombre: "Baño Planta Baja - Varones",
         usuario: "Juan",
         horaEntrada: "10:30:45 AM",
         horaSalida: "10:37:52 AM",
         duracion: 427
       }
     - setBanoRecords([...prev, record])
     - setShiftState('WORKING')
     - Agrega a historial: "Retorno Baño" → 10:37:52

7️⃣  HISTORIAL ACTUALIZADO
   Nueva card "Registro de Uso de Baños":
   ┌────────────────────────────────────┐
   │ 🚽 Registro de Uso de Baños        │
   ├────────────────────────────────────┤
   │ Baño Planta Baja - Varones         │
   │ Entrada: 10:30:45                  │
   │ Salida: 10:37:52                   │
   │ Duración: 7m 7s                    │
   └────────────────────────────────────┘

8️⃣  PERSISTENCIA
   localStorage actualizado:
   • majo_bano_usage_records (historial completo)
   • majo_active_bano (limpiado después de salida)
```

---

## 🎨 Interfaz de Usuario

### Modal BanosModal
```
[Diálogo]
Selecciona un Baño
Elige un baño disponible para iniciar tu uso. El tiempo se registrará automáticamente.

[Grid 2 columnas]
┌─────────────────┐  ┌─────────────────┐
│     IMAGEN      │  │     IMAGEN      │
│    130px alto   │  │    130px alto   │
├─────────────────┤  ├─────────────────┤
│ Baño Planta B-V │  │ Baño Planta B-M │
│ Planta 0, Cap 2 │  │ Planta 0, Cap 2 │
├─────────────────┤  ├─────────────────┤
│ ✅ Desocupado  │  │ ✅ Desocupado  │
├─────────────────┤  ├─────────────────┤
│ [IR AL BAÑO]    │  │ [IR AL BAÑO]    │
└─────────────────┘  └─────────────────┘

┌─────────────────┐  ┌─────────────────┐
│     IMAGEN      │  │     IMAGEN      │
├─────────────────┤  ├─────────────────┤
│ Baño Planta A-V │  │ Baño Planta A-M │
├─────────────────┤  ├─────────────────┤
│🚫 Ocupado: Leo  │  │ 🔧 Mantenimiento│
├─────────────────┤  ├─────────────────┤
│ [OCUPADO]       │  │ [MANTENIMIENTO] │
└─────────────────┘  └─────────────────┘
```

### Panel Control - Card de Registro
```
┌─────────────────────────────────────────┐
│ 🚽  Registro de Uso de Baños            │
├─────────────────────────────────────────┤
│ Baño Planta Baja - Varones              │
│ Entrada: 10:30:45                       │
│ Salida: 10:37:52                        │
│ Duración: 7m 7s                         │
├─────────────────────────────────────────┤
│ Baño Planta Baja - Mujeres              │
│ Entrada: 11:15:20                       │
│ Salida: 11:18:05                        │
│ Duración: 2m 45s                        │
└─────────────────────────────────────────┘
```

---

## 🔐 Control de Acceso por Rol

### ADMIN
```
✅ Sidebar: "Gestión de Baños" → /banos (panel completo)
✅ Panel: Botón "Ir al Baño" + Modal
✅ Modal: Crear nuevos baños (en /banos)
✅ Cards: Verde/Rojo/Gris estados
✅ Registros: Ver historial personal
```

### SUPERVISOR
```
❌ Sidebar: NO ve "Gestión de Baños"
✅ Panel: Botón "Ir al Baño" + Modal
✅ Modal: Seleccionar baño (NO crear)
✅ Cards: Solo consulta estados
✅ Registros: Ver historial personal
```

### EMPLEADO
```
❌ Sidebar: NO ve "Gestión de Baños"
✅ Panel: Botón "Ir al Baño" + Modal
✅ Modal: Seleccionar baño (NO crear)
✅ Cards: Solo consulta estados
✅ Registros: Ver historial personal
```

---

## 💾 Estructura de Datos

### BanoUsageRecord (Guardado en localStorage)
```typescript
{
  id: "BANO-1718449845123",        // ID único
  banoId: "BAN-001",                // Referencia a baño
  banoNombre: "Baño Planta Baja - V",
  usuario: "Juan Pérez",
  horaEntrada: "2:30:45 PM",
  horaSalida: "2:38:12 PM",
  duracion: 427,                    // Segundos
  timestamp: 1718449845123          // Timestamp
}
```

### localStorage Keys
```
"majo_active_bano"           → Registro activo (mientras está en baño)
"majo_bano_usage_records"    → Array de registros completados
```

---

## 🧪 Pruebas Realizadas

### ✅ Prueba 1: Modal Abre Correctamente
```
1. Login como empleado
2. Ve a /menu_principal
3. Click "Ir al Baño"
   ✅ BanosModal abre
   ✅ Muestra grid de baños
   ✅ Cards rectangulares verticales
   ✅ Estados visualizados (verde/rojo/gris)
```

### ✅ Prueba 2: Seleccionar Baño
```
1. En modal, click en baño desocupado
   ✅ Modal cierra
   ✅ Botón cambia a "Retornar"
   ✅ Cronómetro comienza (00:00:00)
   ✅ isInBano = true
```

### ✅ Prueba 3: Cronómetro Funciona
```
1. Esperar 10-15 segundos
   ✅ Cronómetro cuenta: 00:00:10 → 00:00:15
   ✅ Botón animado (animate-pulse)
   ✅ Historial se actualiza con timestamp
```

### ✅ Prueba 4: Retornar del Baño
```
1. Click "Retornar"
   ✅ Cronómetro se detiene
   ✅ Nueva card "Registro de Uso" aparece
   ✅ Muestra entrada, salida, duración
   ✅ Estado vuelve a WORKING
```

### ✅ Prueba 5: Persistencia localStorage
```
1. En baño (cronómetro activo)
2. F5 (recargar página)
   ✅ Cronómetro continúa contando
   ✅ Datos se recuperan
   ✅ isInBano sigue siendo true
```

### ✅ Prueba 6: Acceso por Rol
```
ADMIN:
  ✅ Ve "Gestión de Baños" en sidebar
  ✅ Puede ir a /banos

SUPERVISOR:
  ❌ NO ve en sidebar
  ✅ Accede por modal en panel

EMPLEADO:
  ❌ NO ve en sidebar
  ✅ Accede por modal en panel
```

---

## 🚀 Cómo Usar

### Para Empleado/Supervisor:
1. Ve a `/menu_principal`
2. Verás panel con botones (Entrada, Salida, **Ir al Baño**, Break, etc.)
3. Click **"Ir al Baño"**
4. Selecciona un baño desocupado del modal
5. Cronómetro comienza automáticamente
6. Click **"Retornar"** cuando termines
7. Registro se guarda automáticamente

### Para Admin:
1. Todo lo anterior +
2. Accede a `/banos` desde sidebar
3. Gestiona baños (crear, editar, estados)
4. También puede usar el modal como cualquier usuario

---

## 📊 Datos Guardados

Cada vez que un usuario retorna del baño, se guarda:
```javascript
[
  {
    id: "BANO-1718449845123",
    banoId: "BAN-001",
    banoNombre: "Baño Planta Baja - Varones",
    usuario: "Juan Pérez",
    horaEntrada: "2:30:45 PM",
    horaSalida: "2:38:12 PM",
    duracion: 427,
    timestamp: 1718449845123
  },
  {
    id: "BANO-1718450615487",
    banoId: "BAN-002",
    banoNombre: "Baño Planta Baja - Mujeres",
    usuario: "María García",
    horaEntrada: "2:45:30 PM",
    horaSalida: "2:52:15 PM",
    duracion: 405,
    timestamp: 1718450615487
  }
]
```

Puedes acceder con:
```typescript
const { getAllRecords } = useBanoTimer();
const records = getAllRecords();
// Usar para reportes, estadísticas, etc.
```

---

## 🎯 Beneficios de Esta Implementación

| Aspecto | Beneficio |
|---|---|
| **UX/UI** | Modal clara, cards visuales, cronómetro en tiempo real |
| **Acceso** | Admin: control total; Empleado/Supervisor: uso simple |
| **Datos** | Todos los registros guardados y disponibles |
| **Performance** | localStorage local, sin servidor necesario |
| **Mobile** | Grid responsive (1-2 columnas) |
| **Persistencia** | Datos recuperados al recargar página |
| **Escalabilidad** | Fácil migrar a backend en futuro |

---

## 🔮 Próximas Fases

### Fase 2: Backend
- [ ] Guardar registros en BD
- [ ] API POST /api/banos/registro
- [ ] API GET /api/banos/historial/{usuario}

### Fase 3: Reportes
- [ ] Gráficos de tiempo promedio
- [ ] Estadísticas por empleado
- [ ] Reportes diarios/mensuales

### Fase 4: Automatización
- [ ] WebSockets actualizaciones en tiempo real
- [ ] Notificaciones: "¡Llevas 20 minutos en baño!"
- [ ] Email diarios de uso

---

## ✅ Checklist de Entrega

- [x] Modal de selección de baños
- [x] Cards rectangulares verticales
- [x] Cronómetro en tiempo real
- [x] Registro automático de entrada/salida/duración
- [x] Historial en panel de control
- [x] Persistencia en localStorage
- [x] Control de acceso por rol
- [x] Sidebar actualizado (solo admin)
- [x] Integración sin romper funcionalidad existente
- [x] TypeScript sin errores críticos
- [x] Responsive design
- [x] Tema claro/oscuro

---

## 📞 Contacto / Soporte

Para consultas sobre:
- **Cambios de UI**: Modifica componentes en `src/features/banos/components/`
- **Lógica de cronómetro**: Ver `useBanoTimer.ts`
- **Integración en panel**: Ver `EmpleadoDashboard.tsx`
- **Backend integration**: Reemplaza `localStorage` con llamadas API

---

**Implementación completada el 2026-06-15** ✅

¡Sistema de Gestión de Baños totalmente funcional e integrado! 🎉
