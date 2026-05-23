"use client";

import * as React from "react";
import { useJustificaciones } from "../hooks/useJustificaciones";
import { JustificacionCard } from "./JustificacionCard";
import { JustificacionApproveModal, JustificacionRejectModal } from "./JustificacionModals";
import { Skeleton } from "@/components/ui/skeleton";

export function JustificacionesContainer() {
  const {
    justificaciones,
    isLoading,
    selectedJustificacion,
    isAprobarModalOpen,
    setIsAprobarModalOpen,
    isDesaprobarModalOpen,
    setIsDesaprobarModalOpen,
    approve,
    reject,
    openApprove,
    openReject
  } = useJustificaciones();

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
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <Skeleton className="h-[250px] rounded-xl" />
          <Skeleton className="h-[250px] rounded-xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen w-full font-inter p-4 md:p-8 space-y-8 bg-transparent animate-in fade-in duration-500">
      {/* ── HEADER ── */}
      <header className="flex flex-wrap justify-between items-start gap-4 pb-4 border-b border-slate-200 text-left">
        <div className="space-y-1 text-left">
          <h1 className="text-3xl font-black tracking-tighter uppercase text-[#004a99] leading-none">Gestión de Justificaciones</h1>
          <p className="text-sm text-slate-500 font-medium">Aprobación de solicitudes — <span className="font-black text-[#0061bd]">Keneth David</span></p>
        </div>
        <div className="text-right">
          <p className="text-3xl font-black text-[#004a99] leading-none tabular-nums">{formattedTime}</p>
          <p className="text-[11px] font-bold text-black mt-1 capitalize">{formattedDate}</p>
        </div>
      </header>

      <div className="flex flex-col gap-8 py-4">
        <h2 className="text-3xl font-black tracking-tighter uppercase text-[#004a99] text-center drop-shadow-sm">
          Justificaciones Pendientes de Aprobación
        </h2>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {justificaciones.map((j) => (
            <JustificacionCard 
              key={j.id} 
              justificacion={j} 
              onApprove={() => openApprove(j)} 
              onReject={() => openReject(j)} 
            />
          ))}
        </div>
      </div>

      {/* MODALES */}
      <JustificacionApproveModal 
        isOpen={isAprobarModalOpen} 
        onClose={() => setIsAprobarModalOpen(false)} 
        justificacion={selectedJustificacion} 
        onConfirm={(com) => selectedJustificacion && approve(selectedJustificacion.id, com)}
      />

      <JustificacionRejectModal 
        isOpen={isDesaprobarModalOpen} 
        onClose={() => setIsDesaprobarModalOpen(false)} 
        justificacion={selectedJustificacion} 
        onConfirm={(mot) => selectedJustificacion && reject(selectedJustificacion.id, mot)}
      />
    </div>
  );
}
