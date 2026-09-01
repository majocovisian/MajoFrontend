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
import { useBanos } from "@/features/banos/hooks/useBanos";
import { SupervisorAcciones } from "@/features/empleados/components/SupervisorAcciones";

export function ControlAsistencia() {
  const { currentTime } = useClock();
  const logic = useAttendanceLogic();
  const L: any = logic as any;

  // ✅ Hooks reales de baños
  const idEmpleado = L.user?.id != null ? String(L.user.id) : null;
  const { banos, ocupar, liberar } = useBanos(idEmpleado ?? "");
  const banoTimer = useBanoTimer(idEmpleado);

  const [banosModalOpen, setBanosModalOpen] = useState(false);
  const [showDocsModal, setShowDocsModal] = useState(false);
  const [showReceiptsModal, setShowReceiptsModal] = useState(false);
  const [showFacturaModal, setShowFacturaModal] = useState(false);
  const [selectedDayInfo, setSelectedDayInfo] = useState<any>(null);

  const handleReturnBano = async () => {
    try {
      await liberar();
      await banoTimer.detenerTimer();
    } catch (error) {
      console.error("Error al liberar baño:", error);
    }
  };

  const handleBanoSelected = async (banoOrId: any) => {
    const id =
      typeof banoOrId === "object" && banoOrId !== null
        ? String(banoOrId.id)
        : String(banoOrId);
    try {
      await ocupar(id);
      await banoTimer.iniciarTimer();
    } catch (error) {
      console.error("Error al iniciar baño:", error);
      throw error;
    }
  };

  const formattedTime = currentTime.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true });
  const formattedDate = currentTime.toLocaleDateString("es-PE", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

  // ✅ Header compatible con ambos hooks (cargo/area del viejo, nombre del nuevo)
  const nombreEmpleado = L.empData?.nombre ?? L.selectedEmployee ?? "";
  const cargoEmpleado = L.empData?.cargo ?? null;
  const areaEmpleado = L.empData?.area ?? null;

  return (
    <div className="w-full min-h-[calc(100vh-1rem)] p-4 md:p-8 flex flex-col gap-6 font-inter bg-slate-50 text-slate-900 dark:bg-dark-bg dark:text-white transition-colors duration-300">
      {/* HEADER FIJO */}
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-md border border-slate-200 bg-white px-5 py-4 text-left shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex min-w-0 items-center gap-4 text-left">
          <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-md bg-[#004a99] text-white shadow-sm md:flex">
            <Clock size={22} />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] font-black uppercase tracking-[0.22em] text-[#0061bd]">Módulo de control de asistencia</p>
            <h1 className="mt-1 truncate text-2xl font-black uppercase leading-none text-[#004a99] md:text-3xl">Registro de Asistencia</h1>
            <p className="mt-1 text-sm font-medium text-slate-500">
              {cargoEmpleado ? (
                <>
                  Cargo: <span className="font-black text-[#0061bd]">{cargoEmpleado}</span> · Área:{" "}
                  <span className="font-black text-[#0061bd]">{areaEmpleado}</span>
                </>
              ) : (
                <>
                  Empleado: <span className="font-black text-[#0061bd]">{nombreEmpleado}</span>
                </>
              )}
            </p>
          </div>
        </div>
        {logic.userRole?.toLowerCase().includes("supervisor") && (
          <SupervisorAcciones />
        )}
        <div className="text-right">
          <p className="text-2xl font-black leading-none text-[#004a99] tabular-nums md:text-3xl">{formattedTime}</p>
          <p className="mt-1 text-[11px] font-bold capitalize text-slate-500 dark:text-slate-300">{formattedDate}</p>
        </div>
      </header>

      {/* MÓDULOS DINÁMICOS */}
      <ActionPanelModule
        logic={logic}
        nowMs={currentTime.getTime()}
        isInBano={banoTimer.activo}
        banoCountdown={banoTimer.activo ? banoTimer.formatoTiempo(banoTimer.restante) : "--:--"}
        banoUsadoHoy={banoTimer.formatoTiempo(banoTimer.tiempoTranscurrido)}
        banoEnExceso={banoTimer.exceso > 0}
        onBanoClick={() => setBanosModalOpen(true)}
        onReturnBano={handleReturnBano}
        onDocsClick={() => setShowDocsModal(true)}
        onReceiptsClick={() => setShowReceiptsModal(true)}
        onFacturaClick={() => setShowFacturaModal(true)}
      />
      <MetricsCalendarModule logic={logic} onDaySelect={setSelectedDayInfo} />

      {/* CONTENEDOR DE MODALES */}
      <ModalsContainer
        showDocs={showDocsModal}
        setShowDocs={setShowDocsModal}
        showReceipts={showReceiptsModal}
        setShowReceipts={setShowReceiptsModal}
        showFactura={showFacturaModal}
        setShowFactura={setShowFacturaModal}
        selectedDayInfo={selectedDayInfo}
        setSelectedDayInfo={setSelectedDayInfo}
        logic={logic}
      />

      {/* Modal de Baños */}
      <BanosModal
        open={banosModalOpen}
        onOpenChange={setBanosModalOpen}
        banos={banos}
        currentUserName={L.selectedEmployee ?? nombreEmpleado}
        onBanoSelected={handleBanoSelected}
      />
    </div>
  );
}