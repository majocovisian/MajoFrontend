"use client";

import * as React from "react";
import {
  CheckCircle2,
  ClipboardCheck,
  ClipboardList,
  Clock3,
  FilePlus2,
  Send,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { useLayoutSession } from "@/features/layout/hooks/useLayoutSession";
import type { EstadoTarea, Tarea } from "@/types/tarea.types";
import { useTareas } from "../hooks/useTareas";
import { TareaCard } from "./TareaCard";
import { TareaCompleteModal } from "./TareaCompleteModal";
import { TareaCreateModal } from "./TareaCreateModal";
import { TareaDeleteModal } from "./TareaDeleteModal";
import { TareaDetailsModal } from "./TareaDetailsModal";
import { TareaReviewModal } from "./TareaReviewModal";
import { TareaStatusTabs } from "./TareaStatusTabs";

const filtros: Array<{ value: "Todas" | EstadoTarea; label: string }> = [
  { value: "Todas", label: "Todas" },
  { value: "Pendiente", label: "Pendientes" },
  { value: "En Progreso", label: "En progreso" },
  { value: "En Revisión", label: "En revisión" },
  { value: "Devuelta", label: "Devueltas" },
  { value: "Completada", label: "Completadas" },
];

export function TareasContainer() {
  const { role } = useLayoutSession();
  const {
    tareas,
    tareasVisibles,
    personas,
    personaActual,
    selectedTarea,
    isCreateModalOpen,
    setIsCreateModalOpen,
    isSubmitModalOpen,
    setIsSubmitModalOpen,
    isReviewModalOpen,
    setIsReviewModalOpen,
    isDeleteModalOpen,
    setIsDeleteModalOpen,
    createTarea,
    startTarea,
    submitTarea,
    approveTarea,
    returnTarea,
    cancelTarea,
    deleteTarea,
    openSubmit,
    openReview,
    openDelete,
  } = useTareas(role);

  const [activeFilter, setActiveFilter] = React.useState<"Todas" | EstadoTarea>("Todas");
  const [detailsTarea, setDetailsTarea] = React.useState<Tarea | null>(null);
  const [currentTime, setCurrentTime] = React.useState(() => new Date());

  React.useEffect(() => {
    const clock = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(clock);
  }, []);

  const filteredTasks = React.useMemo(
    () =>
      activeFilter === "Todas"
        ? tareasVisibles
        : tareasVisibles.filter((tarea) => tarea.estado === activeFilter),
    [activeFilter, tareasVisibles]
  );

  const kpis = React.useMemo(
    () => [
      {
        label: "Total visibles",
        value: tareasVisibles.length,
        icon: ClipboardList,
        color: "text-[#004a99]",
      },
      {
        label: "Por revisar",
        value: tareasVisibles.filter((tarea) => tarea.estado === "En Revisión").length,
        icon: Send,
        color: "text-violet-600",
      },
      {
        label: "En curso",
        value: tareasVisibles.filter((tarea) => ["Pendiente", "En Progreso", "Devuelta"].includes(tarea.estado)).length,
        icon: Clock3,
        color: "text-amber-600",
      },
      {
        label: "Completadas",
        value: tareasVisibles.filter((tarea) => tarea.estado === "Completada").length,
        icon: CheckCircle2,
        color: "text-emerald-600",
      },
    ],
    [tareasVisibles]
  );

  const statusTabs = React.useMemo(
    () =>
      filtros.map((filtro) => ({
        ...filtro,
        count:
          filtro.value === "Todas"
            ? tareasVisibles.length
            : tareasVisibles.filter((tarea) => tarea.estado === filtro.value).length,
      })),
    [tareasVisibles]
  );

  const formattedTime = currentTime?.toLocaleTimeString("es-PE", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
  const formattedDate = currentTime?.toLocaleDateString("es-PE", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="relative min-h-screen w-full animate-in fade-in duration-500 space-y-6 bg-slate-50 p-4 font-inter dark:bg-[#0b0f19] md:p-6 xl:p-8">
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-md border border-slate-200 bg-white px-5 py-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex min-w-0 items-center gap-4">
          <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-md bg-[#004a99] text-white shadow-sm md:flex">
            <ClipboardCheck size={22} />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] font-black uppercase tracking-[0.22em] text-[#0061bd]">
              Gestión operativa
            </p>
            <h1 className="mt-1 truncate text-2xl font-black uppercase leading-none text-[#004a99] md:text-3xl">
              Gestión de tareas
            </h1>
            <p className="mt-1 text-sm font-medium text-slate-500">
              {role === "admin"
                ? `Vista admin · ${tareas.length} tareas en seguimiento`
                : `Bandeja de ${personaActual.nombre} · flujo de entrega y revisión`}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {(role === "admin" || role === "supervisor") && (
            <Button className="rounded-md bg-[#004a99] font-black uppercase text-white hover:bg-[#0061bd]" onClick={() => setIsCreateModalOpen(true)}>
              <FilePlus2 size={16} />
              {role === "admin" ? "Tarea a supervisor" : "Tarea a mi equipo"}
            </Button>
          )}
          <div className="text-right">
            <p suppressHydrationWarning className="text-2xl font-black leading-none text-[#004a99] tabular-nums md:text-3xl">{formattedTime}</p>
            <p className="mt-1 text-[11px] font-bold capitalize text-slate-500 dark:text-slate-300">{formattedDate}</p>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        {kpis.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="flex min-h-28 items-center justify-between rounded-md border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">{label}</p>
              <p className="mt-1 text-3xl font-black text-slate-900 dark:text-white">{value}</p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-md bg-slate-50 dark:bg-slate-800">
              <Icon size={22} className={color} />
            </div>
          </div>
        ))}
      </div>

      <Tabs value={activeFilter} onValueChange={(value) => setActiveFilter(value as "Todas" | EstadoTarea)} className="gap-4">
        <TareaStatusTabs items={statusTabs} />

        {filtros.map((filtro) => (
          <TabsContent key={filtro.value} value={filtro.value} className="mt-0">
            {filteredTasks.length === 0 ? (
              <EmptyState />
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5">
                {filteredTasks.map((tarea) => (
                  <TareaCard
                    key={tarea.id}
                    tarea={tarea}
                    role={role}
                    onStart={() => startTarea(tarea)}
                    onSubmit={() => openSubmit(tarea)}
                    onReview={() => openReview(tarea)}
                    onCancel={() => cancelTarea(tarea)}
                    onDelete={() => openDelete(tarea)}
                    onView={() => setDetailsTarea(tarea)}
                  />
                ))}
              </div>
            )}
          </TabsContent>
        ))}
      </Tabs>

      <TareaCreateModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        personas={
          role === "admin"
            ? personas.filter((persona) => persona.rol === "supervisor")
            : role === "supervisor"
              ? personas.filter((persona) => persona.id === personaActual.id || (persona.rol === "empleado" && persona.departamento === personaActual.departamento))
              : personas
        }
        onCreate={createTarea}
      />

      <TareaCompleteModal
        isOpen={isSubmitModalOpen}
        onClose={() => setIsSubmitModalOpen(false)}
        tarea={selectedTarea}
        onConfirm={(comentario, evidenciaNombre) =>
          selectedTarea && submitTarea(selectedTarea, comentario, evidenciaNombre)
        }
      />

      <TareaReviewModal
        isOpen={isReviewModalOpen}
        onClose={() => setIsReviewModalOpen(false)}
        tarea={selectedTarea}
        onApprove={(comentario) => selectedTarea && approveTarea(selectedTarea, comentario)}
        onReturn={(comentario) => selectedTarea && returnTarea(selectedTarea, comentario)}
      />

      <TareaDeleteModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        tarea={selectedTarea}
        onConfirm={() => selectedTarea && deleteTarea(selectedTarea.id)}
      />

      <TareaDetailsModal
        isOpen={Boolean(detailsTarea)}
        onClose={() => setDetailsTarea(null)}
        tarea={detailsTarea}
      />
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex min-h-64 flex-col items-center justify-center rounded-md border border-dashed border-slate-200 bg-white text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <ClipboardList size={34} className="text-slate-300" />
      <p className="mt-3 text-sm font-black uppercase text-slate-500">Sin tareas en este estado</p>
      <p className="mt-1 text-xs font-semibold text-slate-400">Cambia de filtro o crea una nueva tarea.</p>
    </div>
  );
}
