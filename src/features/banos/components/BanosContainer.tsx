// src/features/banos/components/BanosContainer.tsx
"use client";

import React from "react";
import { BanoCard } from "./BanoCard";
import { CrearBanoModal } from "./CrearBanoModal";
import { EditarBanoModal } from "./EditarBanoModal";
import { useBanos } from "../hooks/useBanos"; // ✅ nuevo hook
import { banosService } from "../services/banosService"; // ✅ import estático
import { useLayoutSession } from "@/features/layout/hooks/useLayoutSession";
import { Toilet } from "lucide-react";
import { useClock } from "@/features/dashboard/hooks/useClock";
import { toast } from "sonner";
import type { CreateBanoDto, UpdateBanoDto } from "@/types/bano.types";

export function BanosContainer() {
  const { role, user } = useLayoutSession();

  // ✅ NUEVO: useBanos reemplaza a useBanosManager (lista + socket + ocupar/liberar)
  const { banos, loading, ocupar, liberar } = useBanos(user?.id?.toString());

  const { formattedTime, formattedDate } = useClock();

  // ✅ HANDLER: Ocupar baño (solo empleado)
  const handleOcupar = async (banoId: string) => {
    if (!user?.id) {
      toast.error("No se pudo identificar tu cuenta");
      return;
    }
    try {
      await ocupar(banoId);
      toast.success("Baño ocupado correctamente");
    } catch (err: any) {
      toast.error(err.message || "No se pudo ocupar el baño");
    }
  };

  // ✅ HANDLER: Liberar baño (empleado libera el suyo, admin puede liberar cualquiera)
  // Nota: el backend identifica al empleado por el JWT del socket, no por el banoId
  const handleLiberar = async (_banoId: string) => {
    try {
      await liberar();
      toast.success("Baño liberado correctamente");
    } catch (error: any) {
      console.error("Error al liberar:", error);
      toast.error(error.message || "No se pudo liberar el baño");
    }
  };

  // ✅ HANDLER: Toggle mantenimiento (solo admin)
  const handleMaintenance = async (banoId: string) => {
    const bano = banos.find((b) => b.id === banoId);
    if (!bano) return;

    try {
      const nuevoEstado =
        bano.estado === "mantenimiento" ? "disponible" : "mantenimiento";

      await banosService.editar(banoId, { estado: nuevoEstado });
      // El WebSocket actualizará automáticamente la lista en todos los paneles
      toast.success(
        nuevoEstado === "mantenimiento"
          ? "Baño marcado como Mantenimiento"
          : "Baño marcado como Disponible",
      );
    } catch (error: any) {
      console.error("Error cambiando estado:", error);
      toast.error(error.message || "No se pudo actualizar el estado del baño");
    }
  };

  // ✅ HANDLER: Crear baño (admin)
  const handleCrear = async (data: CreateBanoDto, imagen?: File) => {
    try {
      await banosService.crear(data, imagen);
      toast.success("Baño creado correctamente");
    } catch (error: any) {
      console.error("Error creando baño:", error);
      toast.error(error.message || "No se pudo crear el baño");
    }
  };

  // ✅ HANDLER: Actualizar baño (admin)
  const handleActualizar = async (
    id: string,
    data: UpdateBanoDto,
    imagen?: File,
  ) => {
    try {
      await banosService.editar(id, data, imagen);
      toast.success("Baño actualizado correctamente");
    } catch (error: any) {
      console.error("Error actualizando baño:", error);
      toast.error(error.message || "No se pudo actualizar el baño");
    }
  };

  // ✅ HANDLER: Eliminar baño (admin)
  const handleEliminar = async (id: string) => {
    try {
      await banosService.eliminar(id);
      toast.success("Baño eliminado correctamente");
    } catch (error: any) {
      console.error("Error eliminando baño:", error);
      toast.error(error.message || "No se pudo eliminar el baño");
    }
  };

  // ✅ ESTADO DE CARGA
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="animate-pulse text-slate-600 dark:text-slate-400">
          Cargando baños...
        </div>
      </div>
    );
  }

  // ✅ ESTADÍSTICAS
  const estadisticas = {
    total: banos.length,
    ocupados: banos.filter((b) => b.estado === "ocupado").length,
    disponibles: banos.filter((b) => b.estado === "disponible").length,
    mantenimiento: banos.filter((b) => b.estado === "mantenimiento").length,
  };

  return (
    <div className="w-full h-full p-6 space-y-6">
      {/* ── HEADER */}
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

        <div className="flex items-center gap-4">
          {role === "admin" && <CrearBanoModal onCrear={handleCrear} />}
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
            Disponibles
          </p>
          <p className="text-2xl font-bold text-green-600">
            {estadisticas.disponibles}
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
            currentUserId={user?.id?.toString()}
            currentUserName={user?.name}
            onOcupar={() => handleOcupar(bano.id)}
            onLiberar={() => handleLiberar(bano.id)}
            onMaintenance={() => handleMaintenance(bano.id)}
            onEliminar={() => handleEliminar(bano.id)}
            editComponent={
              role === "admin" ? (
                <EditarBanoModal bano={bano} onActualizar={handleActualizar} />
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
            {role === "admin"
              ? "Crea el primer baño usando el botón de arriba"
              : "Contacta con administración para agregar baños"}
          </p>
        </div>
      )}
    </div>
  );
}
