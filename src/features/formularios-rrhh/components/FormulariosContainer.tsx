"use client";

import * as React from "react";
import { useFormularios } from "../hooks/useFormularios";
import { FormulariosSidebar } from "./FormulariosSidebar";
import { FormulariosOptionsTable } from "./FormulariosOptionsTable";
import { useLayoutSession } from "@/features/layout/hooks/useLayoutSession";
import { CatalogoColor } from "@/features/ventas/components/CatalogoColor";
import type { ClaveCatalogoColor } from "@/features/ventas/services/catalogoColorService";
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
    filtroEstado,
    setFiltroEstado,
    isLoading,
  } = useFormularios();

  const { role } = useLayoutSession();
  const esAdmin = role === "admin";
  const [verColor, setVerColor] = React.useState<ClaveCatalogoColor | null>(null);
  const catalogoColor = esAdmin ? verColor : null;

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
            className="animate-spin text-[#004a99]"
          />
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
            Cargando catálogos...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative h-auto w-full animate-in fade-in bg-transparent p-4 font-inter duration-500 md:p-8">
      <div className="space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4 rounded-md border border-slate-200 bg-white px-5 py-4 text-left shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex min-w-0 items-center gap-4 text-left">
            <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-md bg-[#004a99] text-white shadow-sm md:flex">
              <ClipboardList size={22} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-black uppercase tracking-[0.22em] text-[#0061bd] dark:text-blue-300">
                Configuración administrativa
              </p>
              <h1 className="mt-1 truncate text-2xl font-black uppercase leading-none text-[#004a99] md:text-3xl dark:text-white">
                Formularios RRHH
              </h1>
              <p className="mt-1 text-sm font-medium text-slate-500 dark:text-slate-300">
                Catálogos y selects usados en altas, registros y formularios
                internos.
              </p>
            </div>
          </div>
          <div className="text-right">
            <p
              className="text-2xl font-black leading-none text-[#004a99] tabular-nums md:text-3xl dark:text-white"
              suppressHydrationWarning
            >
              {formattedTime}
            </p>
            <p className="mt-1 text-[11px] font-bold capitalize text-slate-500 dark:text-slate-300">
              {formattedDate}
            </p>
          </div>
        </header>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[300px_1fr] xl:grid-cols-[340px_1fr]">
          <FormulariosSidebar
            categoria={categoria}
            setCategoria={(key) => {
              setVerColor(null);
              setCategoria(key);
            }}
            mostrarColor={esAdmin}
            colorActual={catalogoColor}
            onElegirColor={setVerColor}
            catalogosMeta={catalogosMeta}
          />

          <div className="min-w-0">
            {catalogoColor ? (
              <CatalogoColor key={catalogoColor} clave={catalogoColor} />
            ) : (
              <FormulariosOptionsTable
                options={currentOptions}
                currentMeta={currentMeta ?? catalogosMeta[0]}
                editingId={editingId}
                setEditingId={setEditingId}
                onAdd={addOption}
                onUpdate={updateOption}
                onDelete={deleteOption}
                onReactivate={reactivarOption}
                onReorder={reorderOptions}
                filtroEstado={filtroEstado}
                onFiltroEstadoChange={setFiltroEstado}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
