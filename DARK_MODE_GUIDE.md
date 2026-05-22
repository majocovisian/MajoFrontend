# 🌙 Guía de Implementación - Dark Mode Global

Este documento describe cómo el proyecto ha sido configurado para soportar Dark Mode de forma global y automática en todos los componentes y vistas.

## 📋 Contenido

1. [Configuración Global](#configuración-global)
2. [Estructura de Componentes](#estructura-de-componentes)
3. [Ejemplos de Uso](#ejemplos-de-uso)
4. [Actualización de Componentes Existentes](#actualización-de-componentes-existentes)
5. [Mejores Prácticas](#mejores-prácticas)

---

## 🔧 Configuración Global

### Variables CSS en `globals.css`

Se han definido variables CSS personalizadas en la sección `.dark`:

```css
.dark {
  /* Colores personalizados para Dark Mode */
  --dark-principal: oklch(0.12 0.02 247.85);    /* Fondo principal oscuro */
  --dark-card: oklch(0.18 0.02 247.85);         /* Fondo de tarjetas */
  --dark-primary: oklch(0.98 0 0);              /* Texto principal (blanco) */
  --dark-secondary: oklch(0.75 0.01 247.85);    /* Texto secundario (gris claro) */
}
```

### Estilos Globales en `@layer base`

Se han agregado estilos globales automáticos para:

- ✅ **Body en dark mode**: Fondo oscuro (`bg-[#0f172a]`) y texto blanco
- ✅ **Inputs, Selects, Textarea**: Fondo oscuro, texto blanco, bordes sutiles
- ✅ **Focus states**: Ring azul, borde resaltado
- ✅ **Placeholders**: Gris oscuro visible
- ✅ **States deshabilitados**: Opacidad reducida, cursor no-allowed
- ✅ **Labels**: Texto claro automático

```css
@layer base {
  .dark body {
    @apply bg-[#0f172a] text-white;
    color-scheme: dark;
  }

  .dark input,
  .dark textarea,
  .dark select {
    @apply bg-slate-800 text-white border-slate-700;
    color-scheme: dark;
  }
  /* ... más estilos ... */
}
```

### HTML Root con Dark Mode

En `layout.tsx`, el elemento `<html>` incluye la clase `dark` por defecto:

```tsx
<html lang="es" className={`${inter.variable} h-full antialiased dark`} suppressHydrationWarning>
```

Esto asegura que Dark Mode está habilitado globalmente. Puedes usar el `ThemeProvider` para permitir al usuario alternar entre modos.

---

## 🎨 Estructura de Componentes

### Componentes Dark Mode Incluidos

Se han creado 4 componentes reutilizables que heredan automáticamente los estilos globales:

#### 1. **DarkCard** (`dark-card.tsx`)
Tarjeta con soporte automático para Dark Mode.

```tsx
import { DarkCard } from "@/components/ui/dark-card"

export function MyComponent() {
  return (
    <DarkCard title="Mi Tarjeta" subtitle="Descripción">
      Contenido aquí
    </DarkCard>
  )
}
```

#### 2. **DarkInput** (`dark-input.tsx`)
Input con estilos oscuros automáticos.

```tsx
import { DarkInput } from "@/components/ui/dark-input"

export function LoginForm() {
  return (
    <DarkInput
      label="Email"
      placeholder="ejemplo@mail.com"
      type="email"
      helperText="Ingrese un email válido"
    />
  )
}
```

#### 3. **DarkSelect** (`dark-select.tsx`)
Select con opciones visibles en modo oscuro.

```tsx
import { DarkSelect } from "@/components/ui/dark-select"

export function FilterComponent() {
  const [value, setValue] = useState("")
  
  return (
    <DarkSelect
      label="Seleccione una opción"
      placeholder="Escoja..."
      options={[
        { value: "opt1", label: "Opción 1" },
        { value: "opt2", label: "Opción 2" },
      ]}
      onValueChange={setValue}
      value={value}
    />
  )
}
```

#### 4. **DarkTextarea** (`dark-textarea.tsx`)
Textarea con estilos oscuros automáticos.

```tsx
import { DarkTextarea } from "@/components/ui/dark-textarea"

export function CommentForm() {
  return (
    <DarkTextarea
      label="Comentarios"
      placeholder="Ingrese sus comentarios..."
      rows={4}
      helperText="Máximo 500 caracteres"
    />
  )
}
```

---

## 📚 Ejemplos de Uso

### Ejemplo 1: Formulario Completo

```tsx
import { DarkCard } from "@/components/ui/dark-card"
import { DarkInput } from "@/components/ui/dark-input"
import { DarkSelect } from "@/components/ui/dark-select"
import { DarkTextarea } from "@/components/ui/dark-textarea"
import { Button } from "@/components/ui/button"

export function FilterPanel() {
  const [filters, setFilters] = useState({
    name: "",
    role: "",
    comments: "",
  })

  const handleChange = (field: string, value: string) => {
    setFilters(prev => ({ ...prev, [field]: value }))
  }

  return (
    <DarkCard title="Filtros de Búsqueda">
      <div className="grid gap-4">
        <DarkInput
          label="Nombre"
          placeholder="Ingrese el nombre..."
          value={filters.name}
          onChange={(e) => handleChange("name", e.target.value)}
        />

        <DarkSelect
          label="Rol"
          options={[
            { value: "admin", label: "Administrador" },
            { value: "user", label: "Usuario" },
            { value: "guest", label: "Invitado" },
          ]}
          onValueChange={(value) => handleChange("role", value)}
          value={filters.role}
        />

        <DarkTextarea
          label="Observaciones"
          placeholder="Agregue observaciones aquí..."
          value={filters.comments}
          onChange={(e) => handleChange("comments", e.target.value)}
          rows={3}
        />

        <div className="flex gap-2 pt-4">
          <Button className="bg-blue-600 hover:bg-blue-700">Aplicar Filtros</Button>
          <Button variant="outline">Limpiar</Button>
        </div>
      </div>
    </DarkCard>
  )
}
```

### Ejemplo 2: Panel de Estadísticas Mejorado

```tsx
import { DarkCard } from "@/components/ui/dark-card"

export function StatsPanel() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <DarkCard title="Asistencias">
        <div className="text-3xl font-bold text-blue-400">120</div>
        <p className="text-sm text-slate-400 mt-2">En el período actual</p>
      </DarkCard>

      <DarkCard title="Tardanzas">
        <div className="text-3xl font-bold text-amber-400">8</div>
        <p className="text-sm text-slate-400 mt-2">Último mes</p>
      </DarkCard>

      <DarkCard title="Faltas">
        <div className="text-3xl font-bold text-red-400">3</div>
        <p className="text-sm text-slate-400 mt-2">Justificadas</p>
      </DarkCard>
    </div>
  )
}
```

---

## 🔄 Actualización de Componentes Existentes

### Antes (Sin Dark Mode automático)

```tsx
<div className="bg-white dark:bg-slate-900">
  <input className="bg-slate-50 dark:bg-slate-800" />
</div>
```

### Después (Con Dark Mode automático)

El componente heredará automáticamente los estilos globales:

```tsx
import { DarkCard } from "@/components/ui/dark-card"
import { DarkInput } from "@/components/ui/dark-input"

<DarkCard>
  <DarkInput />
</DarkCard>
```

### Actualización de Componentes Existentes

Si tienes componentes existentes, actualízalos con estas clases Tailwind:

```tsx
// Antes
<div className="bg-white dark:bg-slate-900 text-black dark:text-white">
  <label className="text-gray-700 dark:text-gray-300">Label</label>
  <input className="bg-gray-50 dark:bg-gray-800" />
</div>

// Después (más limpio con herencia global)
<div className="dark:bg-slate-900">
  {/* Hereda bg-white por defecto, dark:bg-slate-900 en dark mode */}
  <label>Label</label> {/* Hereda text-white en dark mode automáticamente */}
  <input /> {/* Hereda bg-slate-800 y text-white en dark mode */}
</div>
```

---

## ✅ Mejores Prácticas

### 1. Usar Componentes Dark Mode para Nuevos Elementos

```tsx
// ✅ CORRECTO
import { DarkInput } from "@/components/ui/dark-input"

<DarkInput label="Nombre" placeholder="..." />

// ❌ EVITAR
<input className="dark:bg-slate-800 dark:text-white" />
```

### 2. Nombrar Variables y Colores Consistentemente

```tsx
// ✅ CORRECTO
const cardClass = "bg-white dark:bg-slate-900"
const textClass = "text-slate-900 dark:text-white"

// ❌ EVITAR
const cardClass = "bg-white dark:bg-gray-900"
const textClass = "text-black dark:text-gray-100"
```

### 3. Usar `color-scheme: dark` en Inputs

```tsx
// ✅ CORRECTO
<input style={{ colorScheme: 'dark' }} />

// Los selectores se renderizan oscuros automáticamente
<select style={{ colorScheme: 'dark' }}>
  <option>Opción 1</option>
</select>

// ❌ EVITAR - Los estilos nativos pueden verse mal
<input />
```

### 4. Mantener Contraste Suficiente

```tsx
// ✅ CORRECTO
<p className="text-slate-900 dark:text-white">Texto principal</p>
<p className="text-slate-600 dark:text-slate-300">Texto secundario</p>
<p className="text-slate-500 dark:text-slate-400">Texto terciario</p>

// ❌ EVITAR - Contraste insuficiente
<p className="text-slate-700 dark:text-slate-200">Difícil de leer</p>
```

### 5. Utilizar Focus States Apropiados

```tsx
// ✅ CORRECTO
<input className="focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400" />

// ❌ EVITAR
<input className="focus:outline-none" />
```

---

## 🎯 Checklist para Implementar Dark Mode en Nuevas Vistas

- [ ] ¿Utiliza `DarkCard` para contenedores?
- [ ] ¿Utiliza `DarkInput`, `DarkSelect`, `DarkTextarea` para formularios?
- [ ] ¿Los textos tienen contraste suficiente: `dark:text-white` o `dark:text-slate-100`?
- [ ] ¿Los títulos usan `dark:text-white`?
- [ ] ¿Las etiquetas usan `dark:text-slate-200`?
- [ ] ¿Los subtítulos usan `dark:text-slate-300`?
- [ ] ¿Los inputs tienen `color-scheme: dark` en CSS?
- [ ] ¿Los focus states están presentes?
- [ ] ¿Se ha probado en navegador con Dark Mode activado?

---

## 📞 Soporte

Si encuentras problemas con Dark Mode:

1. Verifica que la clase `dark` está presente en el elemento `<html>`
2. Verifica que los estilos globales en `globals.css` se están aplicando
3. Usa DevTools para inspeccionar los estilos aplicados
4. Asegúrate de que los colores tengan suficiente contraste (mínimo WCAG AA: 4.5:1)

---

**Última actualización**: 22 de mayo de 2026
