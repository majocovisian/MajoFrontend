// src/features/dashboard/components/ControlAsistencia.tsx
"use client";

import React, { useState } from "react";
import { useClock } from "@/features/dashboard/hooks/useClock";
import { Clock } from "lucide-react";
import { useAttendanceLogic } from "./control/hooks/useAttendanceLogic";
import { ActionPanelModule } from "./control/modules/ActionPanelModule";
import { MetricsCalendarModule } from "./control/modules/MetricsCalendarModule";
import { ModalsContainer } from "./control/modules/ModalsContainer";
import { BanosModal } from "@/features/banos/components/BanosModal";
import { useBanoTimer } from "@/features/banos/hooks/useBanoTimer";
import { useBanosManager } from "@/features/banos/hooks";

export function ControlAsistencia() {
  const { currentTime } = useClock();
  const logic = useAttendanceLogic();
  const { activeBano, startBanoUsage, endBanoUsage } = useBanoTimer();
  const { banos } = useBanosManager();

  // Estados de modales
  const [banosModalOpen, setBanosModalOpen] = useState(false);
  const [showDocsModal, setShowDocsModal] = useState(false);
  const [showReceiptsModal, setShowReceiptsModal] = useState(false);
  const [selectedDayInfo, setSelectedDayInfo] = useState<any>(null);

  // Handler para retorno de baño (CORREGIDO: convierte ID a number y retorna Promise)
  const handleReturnBano = async () => {
    if (!activeBano || !logic.user?.id) return;

    try {
      // Convierte banoId a number explícitamente
      await logic.liberarBano(
        Number(activeBano.banoId),
        logic.user.id.toString(),
      );
      endBanoUsage();
      await logic.handleMarkAction("baño_fin");
    } catch (error) {
      console.error("Error al liberar baño:", error);
    }
  };

  // Handler para seleccionar baño (CORREGIDO: ahora es async y retorna Promise<void>)
  const handleBanoSelected = async (bano: any) => {
    try {
      startBanoUsage(bano.id, bano.nombre, logic.selectedEmployee);
      await logic.handleMarkAction("baño_start");
    } catch (error) {
      console.error("Error al iniciar baño:", error);
    }
  };

  const formattedTime = currentTime.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });

  const formattedDate = currentTime.toLocaleDateString("es-PE", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="w-full min-h-[calc(100vh-1rem)] p-4 md:p-8 flex flex-col gap-6 font-inter bg-slate-50 text-slate-900 dark:bg-dark-bg dark:text-white transition-colors duration-300">
      {/* HEADER FIJO */}
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-md border border-slate-200 bg-white px-5 py-4 text-left shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex min-w-0 items-center gap-4 text-left">
          <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-md bg-[#004a99] text-white shadow-sm md:flex">
            <Clock size={22} />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] font-black uppercase tracking-[0.22em] text-[#0061bd]">
              Módulo de control de asistencia
            </p>
            <h1 className="mt-1 truncate text-2xl font-black uppercase leading-none text-[#004a99] md:text-3xl">
              Registro de Asistencia
            </h1>
            <p className="mt-1 text-sm font-medium text-slate-500">
              Cargo:{" "}
              <span className="font-black text-[#0061bd]">
                {logic.empData.cargo}
              </span>{" "}
              · Área:{" "}
              <span className="font-black text-[#0061bd]">
                {logic.empData.area}
              </span>
            </p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-2xl font-black leading-none text-[#004a99] tabular-nums md:text-3xl">
            {formattedTime}
          </p>
          <p className="mt-1 text-[11px] font-bold capitalize text-slate-500 dark:text-slate-300">
            {formattedDate}
          </p>
        </div>
      </header>

      {/* MÓDULOS DINÁMICOS */}
      <ActionPanelModule
        logic={logic}
        onBanoClick={() => setBanosModalOpen(true)}
        onReturnBano={handleReturnBano}
        onDocsClick={() => setShowDocsModal(true)}
        onReceiptsClick={() => setShowReceiptsModal(true)}
      />

      <MetricsCalendarModule logic={logic} onDaySelect={setSelectedDayInfo} />

      {/* CONTENEDOR DE MODALES */}
      <ModalsContainer
        showDocs={showDocsModal}
        setShowDocs={setShowDocsModal}
        showReceipts={showReceiptsModal}
        setShowReceipts={setShowReceiptsModal}
        selectedDayInfo={selectedDayInfo}
        setSelectedDayInfo={setSelectedDayInfo}
        logic={logic}
      />

      {/* Modal de Baños (CORREGIDO: usa handleBanoSelected async) */}
      <BanosModal
        open={banosModalOpen}
        onOpenChange={setBanosModalOpen}
        banos={banos}
        currentUserName={logic.selectedEmployee}
        onBanoSelected={handleBanoSelected}
      />
    </div>
  );
}
