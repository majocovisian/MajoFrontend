"use client";

import * as React from "react";
import { useFormularios } from "../hooks/useFormularios";
import { FormulariosSidebar } from "./FormulariosSidebar";
import { FormulariosOptionsTable } from "./FormulariosOptionsTable";

export function FormulariosContainer() {
  const {
    categoria,
    setCategoria,
    catalogosMeta,
    currentMeta,
    currentOptions,
    editingId,
    setEditingId,
    addOption,
    deleteOption,
    updateOption,
    reorderOptions
  } = useFormularios();

  const [currentTime, setCurrentTime] = React.useState(new Date());

  React.useEffect(() => {
    const clock = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(clock);
  }, []);

  const formattedTime = currentTime.toLocaleTimeString("es-PE", { hour: "2-digit", minute: "2-digit", hour12: true });
  const formattedDate = currentTime.toLocaleDateString("es-PE", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

  return (
    <div className="relative h-auto w-full animate-in fade-in space-y-8 bg-transparent p-4 font-inter duration-500 md:p-8">
      
      {/* HEADER */}
      <header className="flex flex-wrap items-start justify-between gap-4 rounded-3xl border border-slate-200 bg-white px-6 py-5 text-left shadow-sm">
        <div className="space-y-1 text-left">
          <p className="text-[10px] font-black uppercase tracking-[0.28em] text-[#0061bd]">Configuración administrativa</p>
          <h1 className="text-3xl font-black uppercase leading-none tracking-tighter text-[#004a99]">Formularios RRHH</h1>
          <p className="text-sm font-medium text-slate-500">Catálogos y selects usados en altas, registros y formularios internos.</p>
        </div>
        <div className="text-right">
          <p className="text-3xl font-black leading-none text-[#004a99] tabular-nums" suppressHydrationWarning>{formattedTime}</p>
          <p className="mt-1 text-[11px] font-bold capitalize text-slate-500">{formattedDate}</p>
        </div>
      </header>

      {/* Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Columna Izquierda: Sidebar Config */}
        <div className="lg:col-span-4">
          <FormulariosSidebar 
            categoria={categoria} 
            setCategoria={setCategoria} 
            catalogosMeta={catalogosMeta}
            currentMeta={currentMeta}
            onAdd={addOption} 
          />
        </div>

        {/* Columna Derecha: Tabla de Opciones */}
        <div className="lg:col-span-8">
          <FormulariosOptionsTable 
            options={currentOptions} 
            currentMeta={currentMeta}
            editingId={editingId}
            setEditingId={setEditingId}
            onUpdate={updateOption}
            onDelete={deleteOption}
            onReorder={reorderOptions}
          />
        </div>
      </div>
    </div>
  );
}
