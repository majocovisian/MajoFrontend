// src/features/dashboard/components/ControlAsistencia.tsx
"use client";
import React, { useState, useCallback } from "react";
import { useClock } from "@/features/dashboard/hooks/useClock";
import { Clock, Wifi, WifiOff } from "lucide-react";
import { useAttendanceLogic } from "./control/hooks/useAttendanceLogic";
import { ActionPanelModule } from "./control/modules/ActionPanelModule";
import { MetricsCalendarModule } from "./control/modules/MetricsCalendarModule";
import { ModalsContainer } from "./control/modules/ModalsContainer";
import { BanosModal } from "@/features/banos/components/BanosModal";
import { useBanoTimer } from "@/features/banos/hooks/useBanoTimer";
import { useBanos } from "@/features/banos/hooks/useBanos";

export function ControlAsistencia() {
  const { currentTime } = useClock();

  // ✅ Toda la lógica de asistencia (registro, reporte, baño) vive en logic
  const logic = useAttendanceLogic();

  // ✅ Lista de baños en vivo + ocupar/liberar
  const { banos, ocupar, liberar } = useBanos(logic.user?.id?.toString());

  // ✅ Timer local de baño
  const {
    restante,
    activo: isInBano,
    iniciarTimer,
    detenerTimer,
    hidratarEstado,
    formatoTiempo,
  } = useBanoTimer(logic.user?.id?.toString() ?? null);

  // Estados de modales
  const [banosModalOpen, setBanosModalOpen] = useState(false);
  const [showDocsModal, setShowDocsModal] = useState(false);
  const [showReceiptsModal, setShowReceiptsModal] = useState(false);
  const [selectedDayInfo, setSelectedDayInfo] = useState<any>(null);

  // ✅ Hidratar timer de baño con el estado del día (F5)
  React.useEffect(() => {
    if (!logic.turnoBanoActivo && !logic.banoDiario) return;
    hidratarEstado(
      logic.turnoBanoActivo,
      logic.banoDiario?.tiempo_total ?? 0,
      logic.banoDiario?.exceso ?? 0,
    );
  }, [logic.turnoBanoActivo, logic.banoDiario, hidratarEstado]);

  // ✅ Liberar baño
  const handleReturnBano = useCallback(async () => {
    try {
      await liberar();
      detenerTimer();
    } catch (error: any) {
      console.error("Error al liberar baño:", error.message);
    }
  }, [liberar, detenerTimer]);

  // ✅ Ocupar baño desde el modal
  const handleBanoSelected = useCallback(
    async (banoId: string) => {
      try {
        await ocupar(banoId);
        iniciarTimer();
        setBanosModalOpen(false);
      } catch (error: any) {
        console.error("Error al ocupar baño:", error.message);
      }
    },
    [ocupar, iniciarTimer],
  );

  const formattedTime = currentTime.toLocaleTimeString("es-PE", {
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

  const banoCountdown = formatoTiempo(restante);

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
              Modulo de control de asistencia
            </p>
            <h1 className="mt-1 truncate text-2xl font-black uppercase leading-none text-[#004a99] md:text-3xl">
              Registro de Asistencia
            </h1>
            <p className="mt-1 text-sm font-medium text-slate-500">
              Empleado:{" "}
              <span className="font-black text-[#0061bd]">
                {logic.empData.nombre}
              </span>
            </p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5 text-xs font-medium">
            {logic.socketStatus === "conectado" ? (
              <>
                <Wifi size={14} className="text-emerald-500" />
                <span className="text-emerald-600 dark:text-emerald-400">
                  En vivo
                </span>
              </>
            ) : (
              <>
                <WifiOff size={14} className="text-rose-500" />
                <span className="text-rose-600 dark:text-rose-400">
                  Desconectado
                </span>
              </>
            )}
          </div>
          <div className="text-right">
            <p className="text-2xl font-black leading-none text-[#004a99] tabular-nums md:text-3xl">
              {formattedTime}
            </p>
            <p className="mt-1 text-[11px] font-bold capitalize text-slate-500 dark:text-slate-300">
              {formattedDate}
            </p>
          </div>
        </div>
      </header>

      {/* ✅ SIN props registro/reporte/marcarTiempo: todo va dentro de logic */}
      <ActionPanelModule
        logic={logic}
        nowMs={currentTime.getTime()}
        isInBano={isInBano}
        banoCountdown={banoCountdown}
        activeBano={null}
        onBanoClick={() => setBanosModalOpen(true)}
        onReturnBano={handleReturnBano}
        onDocsClick={() => setShowDocsModal(true)}
        onReceiptsClick={() => setShowReceiptsModal(true)}
      />
      <MetricsCalendarModule logic={logic} onDaySelect={setSelectedDayInfo} />

      <ModalsContainer
        showDocs={showDocsModal}
        setShowDocs={setShowDocsModal}
        showReceipts={showReceiptsModal}
        setShowReceipts={setShowReceiptsModal}
        selectedDayInfo={selectedDayInfo}
        setSelectedDayInfo={setSelectedDayInfo}
        logic={logic}
      />

      <BanosModal
        open={banosModalOpen}
        onOpenChange={setBanosModalOpen}
        banos={banos}
        currentUserId={logic.user?.id?.toString()}
        currentUserName={logic.selectedEmployee || ""}
        onBanoSelected={handleBanoSelected}
      />
    </div>
  );
}
