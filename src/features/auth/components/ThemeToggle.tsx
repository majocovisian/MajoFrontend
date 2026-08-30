"use client";

import * as React from "react";
import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();

  // 🔒 Evita el hydration mismatch: en el servidor no existe `theme`
  // (viene de localStorage), así que el primer render del cliente debe
  // verse EXACTAMENTE igual al del servidor. Solo una vez montado en el
  // navegador confiamos en el tema real y activamos el resaltado.
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => {
    setMounted(true);
  }, []);

  const isLight = mounted ? theme !== "dark" : true;

  return (
    <div className="flex items-center gap-1 rounded-full border border-slate-200 bg-slate-100 p-1 shadow-inner dark:border-slate-700 dark:bg-slate-800">
      <button
        type="button"
        onClick={() => setTheme("light")}
        title="Cambiar a tema claro"
        className={cn(
          "rounded-full p-2 transition-all duration-300",
          isLight
            ? "scale-110 bg-[#0056b3] text-white shadow-md"
            : "text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-400",
        )}
      >
        <Sun className="h-4 w-4" />
      </button>

      <button
        type="button"
        onClick={() => setTheme("dark")}
        title="Cambiar a tema oscuro"
        className={cn(
          "rounded-full p-2 transition-all duration-300",
          !isLight
            ? "scale-110 bg-slate-600 text-white shadow-md"
            : "text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-400",
        )}
      >
        <Moon className="h-4 w-4" />
      </button>
    </div>
  );
}
