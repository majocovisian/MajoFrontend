"use client";

import { cn } from "@/lib/utils";
import type { VentasTab, VentasTabId } from "../constants/ventas.constants";

type VentasTabsProps = {
  tabs: VentasTab[];
  active: VentasTabId;
  onChange: (id: VentasTabId) => void;
};

const COUNT_TONES = {
  brand: "border-[#004a99]/20 bg-[#004a99]/10 text-[#004a99] dark:border-blue-300/20 dark:bg-blue-300/10 dark:text-blue-200",
  warning: "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-400/30 dark:bg-amber-500/15 dark:text-amber-300",
};

export function VentasTabs({ tabs, active, onChange }: VentasTabsProps) {
  return (
    <nav className="flex flex-wrap gap-2" aria-label="Vistas de ventas">
      {tabs.map(({ id, label, icon: Icon, count, countTone = "brand" }) => {
        const isActive = id === active;

        return (
          <button
            key={id}
            type="button"
            onClick={() => onChange(id)}
            aria-pressed={isActive}
            className={cn(
              "flex h-10 items-center gap-2 rounded-full border px-4 text-[11px] font-black uppercase tracking-wide shadow-sm transition-colors",
              isActive
                ? "border-[#004a99] bg-[#004a99] text-white hover:bg-[#0061bd]"
                : "border-slate-200 bg-white text-slate-600 hover:border-[#004a99]/30 hover:text-[#004a99] dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:text-white",
            )}
          >
            <Icon size={14} />
            {label}
            {count !== undefined && (
              <span
                className={cn(
                  "rounded-full border px-2 py-0.5 text-[10px] font-black tabular-nums",
                  isActive ? "border-white/30 bg-white/20 text-white" : COUNT_TONES[countTone],
                )}
              >
                {count}
              </span>
            )}
          </button>
        );
      })}
    </nav>
  );
}
