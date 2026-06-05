"use client";

import { TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { EstadoTarea } from "@/types/tarea.types";

export type TareaFiltro = "Todas" | EstadoTarea;

interface TareaStatusTab {
  value: TareaFiltro;
  label: string;
  count: number;
}

interface Props {
  items: TareaStatusTab[];
}

export function TareaStatusTabs({ items }: Props) {
  return (
    <TabsList className="grid h-11 w-full grid-cols-2 overflow-hidden rounded-md border border-slate-200 bg-white p-0 shadow-sm dark:border-slate-800 dark:bg-slate-900 md:grid-cols-3 xl:grid-cols-6">
      {items.map((item) => (
        <TabsTrigger
          key={item.value}
          value={item.value}
          className="h-full rounded-none border-b-2 border-transparent px-2 text-[11px] font-black uppercase text-slate-500 !shadow-none transition-colors hover:bg-slate-50 hover:text-[#004a99] data-active:border-[#004a99] data-active:!bg-transparent data-active:text-[#004a99] data-active:!shadow-none dark:text-slate-300 dark:hover:bg-slate-800 dark:data-active:!bg-transparent dark:data-active:text-blue-200"
        >
          <span>{item.label}</span>
          <span className="ml-1.5 text-[10px] font-black text-slate-400">({item.count})</span>
        </TabsTrigger>
      ))}
    </TabsList>
  );
}
