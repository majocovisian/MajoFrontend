"use client";

import { BadgeCheck } from "lucide-react";
import { useVendedoresVodafone } from "@/hooks/useVendedoresVodafone";
import { cn } from "@/lib/utils";

export function EtiquetaVendedorVodafone({ id, className }: { id?: number | string | null; className?: string }) {
  const vendedores = useVendedoresVodafone();
  if (!vendedores?.has(Number(id))) return null;
  return (
    <span
      className={cn(
        "inline-flex w-fit shrink-0 items-center gap-1 whitespace-nowrap rounded border border-rose-200 bg-rose-50 px-1.5 py-px align-middle text-[9px] font-black uppercase leading-normal tracking-wide text-rose-600 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300",
        className,
      )}
    >
      <BadgeCheck size={10} />
      Vendedor Vodafone
    </span>
  );
}
