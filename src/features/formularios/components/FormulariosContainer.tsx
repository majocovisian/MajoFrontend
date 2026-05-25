"use client";

import * as React from "react";
import { useFormularios } from "../hooks/useFormularios";
import { FormulariosSidebar } from "./FormulariosSidebar";
import { FormulariosOptionsTable } from "./FormulariosOptionsTable";

export function FormulariosContainer() {
  const {
    categoria,
    setCategoria,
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

  const categoriaLabel = categoria === 'bancos' ? 'Bancos' : categoria === 'departamentos' ? 'Departamentos' : 'Cargos';

  return (
    <div className="relative h-auto w-full font-inter p-4 md:p-8 space-y-8 bg-transparent animate-in fade-in duration-500">
      
      {/* HEADER */}
      <header className="flex flex-wrap justify-between items-start gap-4 pb-4 border-b border-slate-200 text-left">
        <div className="space-y-1 text-left">
          <h1 className="text-3xl font-black tracking-tighter uppercase text-[#004a99] leading-none">Formularios RRHH</h1>
          <p className="text-sm text-slate-500 font-medium">Configuración de parámetros — <span className="font-black text-[#0061bd]">Keneth David</span></p>
        </div>
        <div className="text-right">
          <p className="text-3xl font-black text-[#004a99] leading-none tabular-nums" suppressHydrationWarning>{formattedTime}</p>
          <p className="text-[11px] font-bold text-black mt-1 capitalize">{formattedDate}</p>
        </div>
      </header>

      {/* Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Columna Izquierda: Sidebar Config */}
        <div className="lg:col-span-4">
          <FormulariosSidebar 
            categoria={categoria} 
            setCategoria={setCategoria} 
            onAdd={addOption} 
          />
        </div>

        {/* Columna Derecha: Tabla de Opciones */}
        <div className="lg:col-span-8">
          <FormulariosOptionsTable 
            options={currentOptions} 
            categoriaLabel={categoriaLabel}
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
