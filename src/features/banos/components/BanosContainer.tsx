"use client";

import React from "react";
import { BanoCard } from "./BanoCard";
import { CrearBanoModal } from "./CrearBanoModal";
import { EditarBanoModal } from "./EditarBanoModal";
import { EliminarBanoModal } from "./EliminarBanoModal";
import { useBanosManager } from "../hooks/useBanosManager";
import { useLayoutSession } from "@/features/layout/hooks/useLayoutSession";
import { Toilet } from "lucide-react";
import { useClock } from "@/features/dashboard/hooks/useClock";
import { toast } from "sonner";
import type { Bano, CreateBanoDto, UpdateBanoDto } from "@/types/bano.types";

export function BanosContainer() {
  const { role, user } = useLayoutSession();
  const {
    banos,
    isLoading,
    ocuparBano,
    liberarBano,
    crearBano,
    actualizarBano,
    cambiarAMantenimiento,
    eliminarBano
  } = useBanosManager();

  const { formattedTime, formattedDate } = useClock();

  const [isDeleteModalOpen, setIsDeleteModalOpen] = React.useState(false);
  const [banoAEliminar, setBanoAEliminar] = React.useState<Bano | null>(null);

  // ✅ HANDLERS ASÍNCRONOS PARA ACCIONES DE TARJETA
  const handleOcupar = async (banoId: string) => {
    if (!user?.id) {
      toast.error("No se pudo identificar tu cuenta");
      return;
    }
    await ocuparBano(banoId, user.id.toString());
  };

  // ✅ CORRECCIÓN CRÍTICA: Lógica condicional por rol
  const handleLiberar = async (banoId: string) => {
    try {
      // Solo empleado pasa su ID. Admin/Sup liberan cualquier baño (undefined).
      const empleadoId = role === "empleado" ? user?.id?.toString() : undefined;

      if (role === "empleado" && !empleadoId) {
        toast.error("No se pudo identificar tu cuenta");
        return;
      }

      await liberarBano(banoId, empleadoId);
      toast.success("Baño liberado correctamente");
    } catch (error) {
      console.error("Error al liberar:", error);
      toast.error("No se pudo liberar el baño");
    }
  };

  // ✅ TOGGLE INTELIGENTE: Entra o Sale de Mantenimiento
  const handleMaintenance = async (banoId: string) => {
    const bano = banos.find((b) => b.id === banoId);

    if (!bano) return;

    try {
      if (bano.estado === "mantenimiento") {
        // SI YA ESTÁ EN MANTENIMIENTO → LO SACAMOS (DISPONIBLE)
        await actualizarBano(banoId, { estado: "disponible" });
        toast.success("Baño marcado como Disponible");
      } else {
        // SI NO ESTÁ → LO PONEMOS EN MANTENIMIENTO
        await cambiarAMantenimiento(banoId);
      }
    } catch (error) {
      console.error("Error cambiando estado:", error);
      toast.error("No se pudo actualizar el estado del baño");
    }
  };

  // ✅ WRAPPERS PARA ADAPTAR FIRMAS DE MODALES
  const handleCrear = async (data: FormData) => {
    try {
      await crearBano(data);
    } catch (error) {
      console.error("Error creando baño:", error);
    }
  };

  const handleActualizar = async (id: string, data: UpdateBanoDto) => {
    try {
      await actualizarBano(id, data);
    } catch (error) {
      console.error("Error actualizando baño:", error);
    }
  };

  // 👇 NUEVO: Handler para eliminar
  const handleEliminar = async (banoId: string) => {
    try {
      await eliminarBano(banoId);
    } catch (error) {
      console.error("Error eliminando baño:", error);
    }
  };

  // ✅ ESTADO DE CARGA NATIVO DEL HOOK
  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="animate-pulse text-slate-600 dark:text-slate-400">
          Cargando baños...
        </div>
      </div>
    );
  }

  // ✅ ESTADÍSTICAS ALINEADAS CON ENUM 'DISPONIBLE'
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
            currentUserName={user?.name}
            onOcupar={() => handleOcupar(bano.id)}
            onLiberar={() => handleLiberar(bano.id)}
            onMaintenance={() => handleMaintenance(bano.id)}
            onDelete={
              role === "admin"
                ? (id) => {
                    setBanoAEliminar(banos.find((b) => b.id === id) ?? null);
                    setIsDeleteModalOpen(true);
                  }
                : undefined
            }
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

      {/* 👇 NUEVO: Modal de eliminación al final */}
      <EliminarBanoModal
        bano={banoAEliminar}
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleEliminar}
      />
    </div>
  );
}