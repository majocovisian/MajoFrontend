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
    <div className="h-11 w-full overflow-x-auto overflow-y-hidden rounded-md border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900 [scrollbar-width:thin] [&::-webkit-scrollbar]:h-1.5 [&::-webkit-scrollbar-button]:hidden [&::-webkit-scrollbar-button]:h-0 [&::-webkit-scrollbar-button]:w-0 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-slate-300 [&::-webkit-scrollbar-track]:bg-transparent dark:[&::-webkit-scrollbar-thumb]:bg-slate-700">
      <TabsList className="flex h-11 w-full min-w-max gap-0 bg-transparent p-0">
        {items.map((item) => (
          <TabsTrigger
            key={item.value}
            value={item.value}
            className="flex h-full min-w-[124px] flex-1 shrink-0 items-center justify-center whitespace-nowrap rounded-none border-b-2 border-transparent px-3 text-[11px] font-black uppercase text-slate-500 !shadow-none transition-colors hover:bg-slate-50 hover:text-[#004a99] data-active:border-[#004a99] data-active:!bg-transparent data-active:text-[#004a99] data-active:!shadow-none dark:text-slate-300 dark:hover:bg-slate-800 dark:data-active:!bg-transparent dark:data-active:text-blue-200"
          >
            <span>{item.label}</span>
            <span className="ml-1.5 text-[10px] font-black text-slate-400">
              ({item.count})
            </span>
          </TabsTrigger>
        ))}
      </TabsList>
    </div>
  );
}
