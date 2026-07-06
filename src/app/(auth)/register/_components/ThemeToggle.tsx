"use client";

import * as React from "react";
import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const currentTheme = mounted ? (theme ?? "light") : "light";
  const isLight = currentTheme !== "dark";

  return (
    <button
      type="button"
      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
      className="relative hidden h-8 w-14 items-center rounded-full border border-white/10 bg-blue-950/35 p-1 shadow-inner transition-colors sm:flex dark:bg-slate-800"
      aria-label="Cambiar tema"
      title="Cambiar tema"
    >
      <div
        className={cn(
          "absolute flex h-5 w-5 items-center justify-center rounded-full bg-white text-blue-600 shadow-md transition-transform duration-300",
          isLight ? "translate-x-0" : "translate-x-7",
        )}
      >
        {isLight ? <Sun size={12} /> : <Moon size={12} />}
      </div>
      <div className="flex w-full justify-between px-1.5 text-blue-200 dark:text-slate-400">
        <Sun size={12} />
        <Moon size={12} />
      </div>
    </button>
  );
}
