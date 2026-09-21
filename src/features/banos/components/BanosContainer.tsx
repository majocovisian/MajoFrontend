"use client";
import React from "react";
import { BanoCard } from "./BanoCard";
import { CrearBanoModal } from "./CrearBanoModal";
import { EditarBanoModal } from "./EditarBanoModal";
import { BanosModal } from "./BanosModal";
import { HistorialBanoHoy } from "./HistorialBanoHoy";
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
  const { historial, loading: historialLoading } = useHistorialBanoHoy(esAdmin);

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

  // ✅ El admin también puede ir al baño (tiempo ilimitado, se guarda en BD).
  // A diferencia de handleOcupar, este SÍ relanza el error para que el
  // modal "Selecciona un baño" mantenga el diálogo abierto si falla.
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

      // ✅ Admin/Supervisor liberando el baño de OTRO empleado usa el
      // endpoint por id (antes esto llamaba siempre a liberar() propio,
      // que solo libera el baño del usuario logueado - nunca el ajeno).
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
      <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-slate-950">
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
    <div className="w-full h-full p-6 space-y-6 bg-slate-50 dark:bg-slate-950">
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-md border border-slate-200 bg-white px-5 py-4 text-left shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex min-w-0 items-center gap-4 text-left">
          <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-md bg-[#004a99] text-white shadow-sm md:flex">
            <Toilet size={22} />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] font-black uppercase tracking-[0.22em] text-[#0061bd] dark:text-blue-400">
              Control de instalaciones
            </p>
            <h1 className="mt-1 truncate text-2xl font-black uppercase leading-none text-[#004a99] md:text-3xl dark:text-white">
              Gestión de Baños
            </h1>
            <p className="mt-1 text-sm font-medium text-slate-500 dark:text-slate-400">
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
              className="flex items-center gap-2 rounded-md bg-teal-600 px-4 py-2 text-sm font-bold text-white shadow-sm transition-colors hover:bg-teal-700"
            >
              <DoorOpen size={16} />
              Ir al Baño
            </button>
          )}
          {role === "admin" && <CrearBanoModal onCrear={handleCrear} />}
          <div className="text-right">
            <p className="text-2xl font-black leading-none text-[#004a99] tabular-nums md:text-3xl dark:text-white">
              {formattedTime}
            </p>
            <p className="mt-1 text-[11px] font-bold capitalize text-slate-500 dark:text-slate-400">
              {formattedDate}
            </p>
          </div>
        </div>
      </header>

      {/* ESTADÍSTICAS - Colores fijos que no se invierten en modo oscuro */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="p-4 bg-white dark:bg-slate-900 rounded-lg shadow border-l-4 border-blue-500">
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Total activos
          </p>
          <p className="text-2xl font-bold text-slate-900 dark:text-white">
            {estadisticas.total}
          </p>
        </div>
        <div className="p-4 bg-white dark:bg-slate-900 rounded-lg shadow border-l-4 border-green-500">
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Disponibles
          </p>
          <p className="text-2xl font-bold text-green-600 dark:text-green-400">
            {estadisticas.disponibles}
          </p>
        </div>
        <div className="p-4 bg-white dark:bg-slate-900 rounded-lg shadow border-l-4 border-red-500">
          <p className="text-sm text-slate-600 dark:text-slate-400">Ocupados</p>
          <p className="text-2xl font-bold text-red-600 dark:text-red-400">
            {estadisticas.ocupados}
          </p>
        </div>
        <div className="p-4 bg-white dark:bg-slate-900 rounded-lg shadow border-l-4 border-gray-500">
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Mantenimiento
          </p>
          <p className="text-2xl font-bold text-gray-600 dark:text-gray-400">
            {estadisticas.mantenimiento}
          </p>
        </div>
        {role === "admin" && (
          <div className="p-4 bg-white dark:bg-slate-900 rounded-lg shadow border-l-4 border-slate-400">
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Inactivos
            </p>
            <p className="text-2xl font-bold text-slate-600 dark:text-slate-400">
              {estadisticas.inactivos}
            </p>
          </div>
        )}
      </div>

      {/* BOTÓN MOSTRAR/OCULTAR INACTIVOS - Siempre visible para admin */}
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

      {/* GRID DE BAÑOS */}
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
        <div className="flex flex-col items-center justify-center min-h-64 text-center bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800">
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

      {/* HISTORIAL DE BAÑO - Solo hoy, solo admin */}
      {esAdmin && (
        <HistorialBanoHoy historial={historial} loading={historialLoading} />
      )}

      {/* MODAL "Selecciona un baño" - el admin también puede ir (tiempo ilimitado) */}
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
