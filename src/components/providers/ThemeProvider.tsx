"use client"

import { ThemeProvider as NextThemesProvider } from "next-themes"
import { ReactNode, useEffect, useState } from "react"

interface ThemeProviderProps {
  children: ReactNode
}

export function ThemeProvider({ children }: ThemeProviderProps) {
  const [mounted, setMounted] = useState(false)

  // 🟢 Forzamos a que el componente espere a que el cliente esté montado.
  // Esto evita cualquier warning de scripts ilegales durante el SSR/Hydration.
  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    // Retornamos un contenedor plano mientras se hidrata para evitar el crash
    return <div className="min-h-full">{children}</div>
  }

  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="light"
      enableSystem={false} 
      storageKey="theme-preference"
    >
      {children}
    </NextThemesProvider>
  )
}