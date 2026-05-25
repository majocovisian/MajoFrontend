"use client";

import * as React from "react";
import { useTareas } from "../hooks/useTareas";
import { TareaCard } from "./TareaCard";
import { TareaCompleteModal } from "./TareaCompleteModal";
import { TareaDeleteModal } from "./TareaDeleteModal";
import { Skeleton } from "@/components/ui/skeleton";

export function TareasContainer() {
  const {
    tareas,
    isLoading,
    selectedTarea,
    isCompleteModalOpen,
    setIsCompleteModalOpen,
    isDeleteModalOpen,
    setIsDeleteModalOpen,
    onComplete,
    onDelete,
    openComplete,
    openDelete
  } = useTareas();

  const [currentTime, setCurrentTime] = React.useState(new Date());

  React.useEffect(() => {
    const clock = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(clock);
  }, []);

  const formattedTime = currentTime.toLocaleTimeString("es-PE", { hour: "2-digit", minute: "2-digit", hour12: true });
  const formattedDate = currentTime.toLocaleDateString("es-PE", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

  if (isLoading) {
    return (
      <div className="p-8 space-y-8">
        <Skeleton className="h-16 w-full rounded-2xl" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          <Skeleton className="h-[200px] rounded-xl" />
          <Skeleton className="h-[200px] rounded-xl" />
          <Skeleton className="h-[200px] rounded-xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="relative h-auto w-full font-inter p-4 md:p-8 space-y-8 bg-transparent animate-in fade-in duration-500">
      
      <div className="relative z-10 space-y-8 flex flex-col w-full pb-10">

        {/* HEADER */}
        <header className="flex flex-wrap justify-between items-start gap-4 pb-4 border-b border-slate-200 text-left">
          <div className="space-y-1 text-left">
            <h1 className="text-3xl font-black tracking-tighter uppercase text-[#004a99] leading-none">Gestión de Tareas</h1>
            <p className="text-sm text-slate-500 font-medium">Tareas asignadas y pendientes — <span className="font-black text-[#0061bd]">Keneth David</span></p>
          </div>
          <div className="text-right">
            <p suppressHydrationWarning className="text-3xl font-black text-[#004a99] leading-none tabular-nums">{formattedTime}</p>
            <p className="text-[11px] font-bold text-black mt-1 capitalize">{formattedDate}</p>
          </div>
        </header>

        {/* GRID DE TAREAS */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {tareas.map((tarea) => (
            <TareaCard 
              key={tarea.id} 
              tarea={tarea} 
              onComplete={() => openComplete(tarea)} 
              onDelete={() => openDelete(tarea)} 
            />
          ))}
        </div>
      </div>

      {/* MODALES */}
      {selectedTarea && (
        <>
          <TareaCompleteModal 
            isOpen={isCompleteModalOpen} 
            onClose={() => setIsCompleteModalOpen(false)} 
            tarea={selectedTarea} 
            onConfirm={(com) => onComplete(selectedTarea.id, com)}
          />
          <TareaDeleteModal 
            isOpen={isDeleteModalOpen} 
            onClose={() => setIsDeleteModalOpen(false)} 
            tarea={selectedTarea} 
            onConfirm={() => onDelete(selectedTarea.id)}
          />
        </>
      )}
    </div>
  );
}
