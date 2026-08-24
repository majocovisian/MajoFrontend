"use client";

import * as React from "react";
import { useFormularios } from "../hooks/useFormularios";
import { FormulariosSidebar } from "./FormulariosSidebar";
import { FormulariosOptionsTable } from "./FormulariosOptionsTable";
import { ClipboardList, Loader2 } from "lucide-react";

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
    reactivarOption,
    reorderOptions,
    mostrarInactivos,
    setMostrarInactivos,
    isLoading,
  } = useFormularios();

  const [currentTime, setCurrentTime] = React.useState(new Date());

  React.useEffect(() => {
    const clock = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(clock);
  }, []);

  const formattedTime = currentTime
    .toLocaleTimeString("es-PE", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    })
    .replace("a. m.", "AM")
    .replace("p. m.", "PM");

  const formattedDate = currentTime.toLocaleDateString("es-PE", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  if (isLoading) {
    return (
      <div className="flex h-[60vh] w-full items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2
            size={48}
            className="animate-spin text-blue-700 dark:text-blue-400"
          />
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
            Cargando catálogos...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-slate-50 font-inter dark:bg-slate-950">
      <div className="mx-auto max-w-400 p-4 sm:p-6 lg:p-8">
        <header className="mb-6 flex flex-col gap-4 rounded-xl border-2 border-slate-300 bg-white p-5 shadow-sm transition-colors duration-200 dark:border-slate-800 dark:bg-slate-900 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-4">
            <div
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg shadow-md"
              style={{ backgroundColor: "#004a99" }}
            >
              <ClipboardList className="h-5 w-5" style={{ color: "white" }} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-black uppercase tracking-[0.22em] text-blue-600 dark:text-blue-400">
                Configuración administrativa
              </p>
              <h1 className="mt-1 truncate text-2xl font-black uppercase leading-none text-blue-800 transition-colors duration-200 dark:text-blue-300 md:text-3xl">
                Formularios RRHH
              </h1>
              <p className="mt-1 text-sm font-medium text-slate-500 dark:text-slate-400">
                Catálogos y selects usados en altas, registros y formularios
                internos.
              </p>
            </div>
          </div>
          <div className="text-right">
            <p
              className="text-2xl font-black leading-none text-blue-800 tabular-nums transition-colors duration-200 dark:text-blue-300 md:text-3xl"
              suppressHydrationWarning
            >
              {formattedTime}
            </p>
            <p className="mt-1 text-xs font-bold capitalize text-slate-500 dark:text-slate-400">
              {formattedDate}
            </p>
          </div>
        </header>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[380px_1fr] xl:grid-cols-[420px_1fr]">
          <FormulariosSidebar
            categoria={categoria}
            setCategoria={setCategoria}
            catalogosMeta={catalogosMeta}
            currentMeta={currentMeta ?? catalogosMeta[0]}
            onAdd={addOption}
          />

          <FormulariosOptionsTable
            options={currentOptions}
            currentMeta={currentMeta ?? catalogosMeta[0]}
            editingId={editingId}
            setEditingId={setEditingId}
            onUpdate={updateOption}
            onDelete={deleteOption}
            onReactivate={reactivarOption}
            onReorder={reorderOptions}
            mostrarInactivos={mostrarInactivos}
            onMostrarInactivosChange={setMostrarInactivos}
          />
        </div>
      </div>
    </div>
  );
}
