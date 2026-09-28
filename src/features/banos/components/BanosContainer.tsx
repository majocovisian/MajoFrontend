"use client";
import React from "react";
import { BanoCard } from "./BanoCard";
import { CrearBanoModal } from "./CrearBanoModal";
import { EditarBanoModal } from "./EditarBanoModal";
import { BanosModal } from "./BanosModal";
import { HistorialBanoModal } from "./HistorialBanoModal";
import { useBanos } from "../hooks/useBanos";
import { useHistorialBanoHoy } from "../hooks/useHistorialBanoHoy";
import { banosService } from "../services/banosService";
import { useLayoutSession } from "@/features/layout/hooks/useLayoutSession";
import { Toilet, Archive, DoorOpen } from "lucide-react";
import { useClock } from "@/features/dashboard/hooks/useClock";
import { toast } from "sonner";
import type { CreateBanoDto, UpdateBanoDto } from "@/types/bano.types";

export function BanosContainer() {
  const { role, user } = useLayoutSession();
  const { banos, loading, ocupar, liberar } = useBanos(user?.id?.toString());
  const { formattedTime, formattedDate } = useClock();
  const [mostrarInactivos, setMostrarInactivos] = React.useState(false);
  const [banosModalOpen, setBanosModalOpen] = React.useState(false);

  const esAdmin = role === "admin";
  const esSupervisor = role === "supervisor";
  const puedeVerHistorial = esAdmin || esSupervisor;
  const { historial, loading: historialLoading } = useHistorialBanoHoy(
    puedeVerHistorial,
  );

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

  const handleIrAlBanoAdmin = async (banoId: string) => {
    if (!user?.id) {
      toast.error("No se pudo identificar tu cuenta");
      throw new Error("Sin usuario");
    }
    try {
      await ocupar(banoId);
      toast.success("Baño ocupado correctamente");
    } catch (err: any) {
      toast.error(err.message || "No se pudo ocupar el baño");
      throw err;
    }
  };

  const handleLiberar = async (banoId: string) => {
    try {
      const bano = banos.find((b) => b.id === banoId);
      const esMiPropioBano = bano?.ocupado_por?.id === user?.id?.toString();

      if ((role === "admin" || role === "supervisor") && !esMiPropioBano && bano?.ocupado_por?.id) {
        await banosService.liberarPorAdmin(banoId, bano.ocupado_por.id);
      } else {
        await liberar();
      }
      toast.success("Baño liberado correctamente");
    } catch (error: any) {
      console.error("Error al liberar:", error);
      toast.error(error.message || "No se pudo liberar el baño");
    }
  };

  const handleMaintenance = async (banoId: string) => {
    const bano = banos.find((b) => b.id === banoId);
    if (!bano) return;
    try {
      const nuevoEstado =
        bano.estado === "mantenimiento" ? "disponible" : "mantenimiento";
      await banosService.editar(banoId, { estado: nuevoEstado });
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

  const handleCrear = async (data: CreateBanoDto, imagen?: File) => {
    try {
      await banosService.crear(data, imagen);
      toast.success("Baño creado correctamente");
    } catch (error: any) {
      console.error("Error creando baño:", error);
      toast.error(error.message || "No se pudo crear el baño");
    }
  };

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

  const handleEliminar = async (id: string) => {
    try {
      await banosService.eliminar(id);
      toast.success("Baño desactivado correctamente");
    } catch (error: any) {
      console.error("Error desactivando baño:", error);
      toast.error(error.message || "No se pudo desactivar el baño");
    }
  };

  const handleReactivar = async (id: string) => {
    try {
      await banosService.reactivar(id);
      toast.success("Baño reactivado correctamente");
    } catch (error: any) {
      console.error("Error reactivando baño:", error);
      toast.error(error.message || "No se pudo reactivar el baño");
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-transparent">
        <div className="animate-pulse text-slate-600 dark:text-slate-400">
          Cargando baños...
        </div>
      </div>
    );
  }

  const banosActivos = banos.filter((b) => b.estado !== "inactivo");
  const banosInactivos = banos.filter((b) => b.estado === "inactivo");
  const banosMostrados = mostrarInactivos ? banos : banosActivos;

  const estadisticas = {
    total: banosActivos.length,
    ocupados: banosActivos.filter((b) => b.estado === "ocupado").length,
    disponibles: banosActivos.filter((b) => b.estado === "disponible").length,
    mantenimiento: banosActivos.filter((b) => b.estado === "mantenimiento")
      .length,
    inactivos: banosInactivos.length,
  };

  return (
    <div className="w-full h-full p-6 space-y-6 bg-transparent">
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-md border border-slate-200 bg-white px-5 py-4 text-left shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex min-w-0 items-center gap-4 text-left">
          <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-md bg-[#004a99] text-white shadow-sm md:flex">
            <Toilet size={22} />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] font-black uppercase tracking-[0.22em] text-[#0061bd] dark:text-blue-300">
              Control de instalaciones
            </p>
            <h1 className="mt-1 truncate text-2xl font-black uppercase leading-none text-[#004a99] md:text-3xl dark:text-white">
              Gestión de Baños
            </h1>
            <p className="mt-1 text-sm font-medium text-slate-500 dark:text-slate-300">
              {role === "admin" && "Panel de administración de baños"}
              {role === "supervisor" && "Supervisión de baños disponibles"}
              {role === "empleado" && "Reserva de baños disponibles"}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          {role === "admin" && (
            <button
              onClick={() => setBanosModalOpen(true)}
              className="flex h-10 items-center gap-2 rounded-full bg-teal-600 px-4 text-[10px] font-black uppercase text-white shadow-sm transition-colors hover:bg-teal-700"
            >
              <DoorOpen size={16} />
              Ir al Baño
            </button>
          )}
          {role === "admin" && <CrearBanoModal onCrear={handleCrear} />}
          {puedeVerHistorial && (
            <HistorialBanoModal
              historial={historial}
              loading={historialLoading}
            />
          )}
          <div className="text-right">
            <p className="text-2xl font-black leading-none text-[#004a99] tabular-nums md:text-3xl">
              {formattedTime}
            </p>
            <p className="mt-1 text-[11px] font-bold capitalize text-slate-500 dark:text-slate-400">
              {formattedDate}
            </p>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="rounded-3xl border border-slate-200 border-l-4 border-l-blue-500 bg-white p-5 shadow-sm dark:border-slate-800 dark:border-l-blue-500 dark:bg-slate-900">
          <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
            Total activos
          </p>
          <p className="mt-3 text-3xl font-black leading-none text-slate-950 dark:text-white">
            {estadisticas.total}
          </p>
        </div>
        <div className="rounded-3xl border border-slate-200 border-l-4 border-l-green-500 bg-white p-5 shadow-sm dark:border-slate-800 dark:border-l-green-500 dark:bg-slate-900">
          <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
            Disponibles
          </p>
          <p className="mt-3 text-3xl font-black leading-none text-green-600 dark:text-green-400">
            {estadisticas.disponibles}
          </p>
        </div>
        <div className="rounded-3xl border border-slate-200 border-l-4 border-l-red-500 bg-white p-5 shadow-sm dark:border-slate-800 dark:border-l-red-500 dark:bg-slate-900">
          <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
            Ocupados
          </p>
          <p className="mt-3 text-3xl font-black leading-none text-red-600 dark:text-red-400">
            {estadisticas.ocupados}
          </p>
        </div>
        <div className="rounded-3xl border border-slate-200 border-l-4 border-l-gray-500 bg-white p-5 shadow-sm dark:border-slate-800 dark:border-l-gray-500 dark:bg-slate-900">
          <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
            Mantenimiento
          </p>
          <p className="mt-3 text-3xl font-black leading-none text-gray-600 dark:text-gray-400">
            {estadisticas.mantenimiento}
          </p>
        </div>
        {role === "admin" && (
          <div className="rounded-3xl border border-slate-200 border-l-4 border-l-slate-400 bg-white p-5 shadow-sm dark:border-slate-800 dark:border-l-slate-400 dark:bg-slate-900">
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
              Inactivos
            </p>
            <p className="mt-3 text-3xl font-black leading-none text-slate-600 dark:text-slate-400">
              {estadisticas.inactivos}
            </p>
          </div>
        )}
      </div>

      {role === "admin" && (
        <button
          onClick={() => setMostrarInactivos(!mostrarInactivos)}
          className="flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200 transition-colors"
        >
          <Archive size={16} />
          {mostrarInactivos
            ? `Ocultar baños inactivos (${banosInactivos.length})`
            : `Mostrar baños inactivos (${banosInactivos.length})`}
        </button>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {banosMostrados.map((bano) => (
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
            onReactivar={() => handleReactivar(bano.id)}
            editComponent={
              role === "admin" ? (
                <EditarBanoModal bano={bano} onActualizar={handleActualizar} />
              ) : undefined
            }
          />
        ))}
      </div>

      {banosMostrados.length === 0 && (
        <div className="flex flex-col items-center justify-center min-h-64 text-center bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="text-6xl mb-4">🚽</div>
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
            {mostrarInactivos
              ? "No hay baños inactivos"
              : "No hay baños registrados"}
          </h3>
          <p className="text-slate-600 dark:text-slate-400 mb-4">
            {role === "admin" && !mostrarInactivos
              ? "Crea el primer baño usando el botón de arriba"
              : "Contacta con administración para agregar baños"}
          </p>
        </div>
      )}

      {esAdmin && (
        <BanosModal
          open={banosModalOpen}
          onOpenChange={setBanosModalOpen}
          banos={banos}
          currentUserId={user?.id?.toString()}
          currentUserName={user?.name}
          onBanoSelected={handleIrAlBanoAdmin}
          unlimitedTime
        />
      )}
    </div>
  );
}
