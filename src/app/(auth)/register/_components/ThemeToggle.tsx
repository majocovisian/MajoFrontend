"use client"

import * as React from "react"
import { useTheme } from "next-themes"
import { Moon, Sun } from "lucide-react"
import { cn } from "@/lib/utils"

export function ThemeToggle() {
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = React.useState(false)

  React.useEffect(() => {
    setMounted(true)
  }, [])

  const currentTheme = mounted ? (theme ?? "light") : "light"
  const isLight = currentTheme !== "dark"

  return (
    <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-full shadow-inner border border-slate-200 dark:border-slate-700">
      <button
        type="button"
        onClick={() => setTheme("light")}
        title="Cambiar a tema claro"
        className={cn(
          "p-2 rounded-full transition-all duration-300",
          isLight
            ? "bg-[#0056b3] text-white shadow-md scale-110"
            : "text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-400"
        )}
      >
        <Sun className="h-4 w-4" />
      </button>

      <button
        type="button"
        onClick={() => setTheme("dark")}
        title="Cambiar a tema oscuro"
        className={cn(
          "p-2 rounded-full transition-all duration-300",
          !isLight
            ? "bg-slate-600 text-white shadow-md scale-110"
            : "text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-400"
        )}
      >
        <Moon className="h-4 w-4" />
      </button>
    </div>
  )
}