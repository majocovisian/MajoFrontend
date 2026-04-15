"use client"

import * as React from "react"
import { Moon, Sun } from "lucide-react"
import { cn } from "@/lib/utils"

export function ThemeToggle() {
  const [theme, setTheme] = React.useState<"light" | "dark">("light")

  React.useEffect(() => {
    const isDark = document.documentElement.classList.contains("dark")
    setTheme(isDark ? "dark" : "light")
  }, [])

  const toggleTheme = (newTheme: "light" | "dark") => {
    if (newTheme === "dark") {
      document.documentElement.classList.add("dark")
    } else {
      document.documentElement.classList.remove("dark")
    }
    setTheme(newTheme)
  }

  return (
    <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-full shadow-inner border border-slate-200 dark:border-slate-700">
      {/* Botón Modo Claro */}
      <button
        onClick={() => toggleTheme("light")}
        className={cn(
          "p-2 rounded-full transition-all duration-300",
          theme === "light" 
            ? "bg-[#0056b3] text-white shadow-md scale-110" 
            : "text-slate-400 hover:text-slate-600"
        )}
      >
        <Sun className="h-4 w-4" />
      </button>

      {/* Botón Modo Oscuro */}
      <button
        onClick={() => toggleTheme("dark")}
        className={cn(
          "p-2 rounded-full transition-all duration-300",
          theme === "dark" 
            ? "bg-slate-600 text-white shadow-md scale-110" 
            : "text-slate-400 hover:text-slate-600"
        )}
      >
        <Moon className="h-4 w-4" />
      </button>
    </div>
  )
}