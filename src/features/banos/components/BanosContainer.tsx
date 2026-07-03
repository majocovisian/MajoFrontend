"use client";

import React, { useEffect, useState } from "react";
import { BanoCard } from "./BanoCard";
import { CrearBanoModal } from "./CrearBanoModal";
import { EditarBanoModal } from "./EditarBanoModal";
import { useBanosManager } from "../hooks/useBanosManager";
import { useLayoutSession } from "@/features/layout/hooks/useLayoutSession";
import { banosMock } from "@/mocks/banos.mock";
import { Toilet } from "lucide-react";
import { useClock } from "@/features/dashboard/hooks/useClock";

export function BanosContainer() {
  const { role, user } = useLayoutSession();
  const {
    banos,
    ocuparBano,
    liberarBano,
    crearBano,
    actualizarBano,
    cambiarAMantenimiento,
  } = useBanosManager(banosMock);

  const { formattedTime, formattedDate } = useClock();
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      setIsMounted(true);
    }, 0);
    return () => clearTimeout(timeoutId);
  }, []);

  const handleOcupar = (banoId: string) => {
    ocuparBano(banoId, user?.name || "Empleado");
  };

  const handleMaintenance = (banoId: string) => {
    cambiarAMantenimiento(banoId);
  };

  if (!isMounted) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="animate-pulse text-slate-600 dark:text-slate-400">
          Cargando baños...
        </div>
      </div>
    );
  }

  const estadisticas = {
    total: banos.length,
    ocupados: banos.filter((b) => b.estado === "ocupado").length,
    desocupados: banos.filter((b) => b.estado === "desocupado").length,
    mantenimiento: banos.filter((b) => b.estado === "mantenimiento").length,
  };

  return (
    <div className="w-full h-full p-6 space-y-6">
      {/* ── HEADER ── */}
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-md border border-slate-200 bg-white px-5 py-4 text-left shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex min-w-0 items-center gap-4 text-left">
          <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-md bg-[#004a99] text-white shadow-sm md:flex">
            <Toilet size={22} />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] font-black uppercase tracking-[0.22em] text-[#0061bd]">
              Control de instalaciones
            </p>
            <h1 className="mt-1 truncate text-2xl font-black uppercase leading-none text-[#004a99] md:text-3xl">
              Gestión de Baños
            </h1>
            <p className="mt-1 text-sm font-medium text-slate-500">
              {role === "admin" && "Panel de administración de baños"}
              {role === "supervisor" && "Supervisión de baños disponibles"}
              {role === "empleado" && "Reserva de baños disponibles"}
            </p>
          </div>
        </div>

        {/* Lado derecho: Botón + Reloj en la misma fila */}
        <div className="flex items-center gap-4">
          {role === "admin" && <CrearBanoModal onCrear={crearBano} />}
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

      {/* ESTADÍSTICAS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 bg-white dark:bg-slate-800 rounded-lg shadow border-l-4 border-blue-500">
          <p className="text-sm text-slate-600 dark:text-slate-400">Total</p>
          <p className="text-2xl font-bold text-slate-900 dark:text-white">
            {estadisticas.total}
          </p>
        </div>

        <div className="p-4 bg-white dark:bg-slate-800 rounded-lg shadow border-l-4 border-green-500">
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Desocupados
          </p>
          <p className="text-2xl font-bold text-green-600">
            {estadisticas.desocupados}
          </p>
        </div>

        <div className="p-4 bg-white dark:bg-slate-800 rounded-lg shadow border-l-4 border-red-500">
          <p className="text-sm text-slate-600 dark:text-slate-400">Ocupados</p>
          <p className="text-2xl font-bold text-red-600">
            {estadisticas.ocupados}
          </p>
        </div>

        <div className="p-4 bg-white dark:bg-slate-800 rounded-lg shadow border-l-4 border-gray-500">
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Mantenimiento
          </p>
          <p className="text-2xl font-bold text-gray-600">
            {estadisticas.mantenimiento}
          </p>
        </div>
      </div>

      {/* GRID DE BAÑOS */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {banos.map((bano) => (
          <BanoCard
            key={bano.id}
            bano={bano}
            role={role}
            currentUserName={user?.name}
            onOcupar={handleOcupar}
            onLiberar={() => liberarBano(bano.id)}
            onMaintenance={handleMaintenance}
            editComponent={
              role === "admin" ? (
                <EditarBanoModal bano={bano} onActualizar={actualizarBano} />
              ) : undefined
            }
          />
        ))}
      </div>

      {/* ESTADO VACÍO */}
      {banos.length === 0 && (
        <div className="flex flex-col items-center justify-center min-h-64 text-center">
          <div className="text-6xl mb-4">🚽</div>
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
            No hay baños registrados
          </h3>
          <p className="text-slate-600 dark:text-slate-400 mb-4">
            {role === "admin" &&
              "Crea el primer baño usando el botón de arriba"}
            {role !== "admin" &&
              "Contacta con administración para agregar baños"}
          </p>
        </div>
      )}
    </div>
  );
}
