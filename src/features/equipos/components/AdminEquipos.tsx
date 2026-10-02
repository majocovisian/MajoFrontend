// src/features/equipos/components/AdminEquipos.tsx
"use client";
import * as React from "react";
import {
  PlusCircle,
  Search,
  ShieldCheck,
  UsersRound,
  Users,
  Layers,
  Merge,
  Loader2,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { DarkCard } from "@/components/ui/dark-card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useClock } from "@/hooks/use-clock";
import type { Equipo, GrupoFusionado } from "@/types/equipo.types";
import { useEquipos } from "../hooks/useEquipos";
import { EquipoCard } from "./EquipoCard";
import { EquipoDeleteConfirmModal } from "./EquipoDeleteConfirmModal";
import { EquipoDetailsModal } from "./EquipoDetailsModal";
import { EquipoFormModal } from "./EquipoFormModal";
import { FusionarEquiposModal } from "./FusionarEquiposModal";
import { GrupoFusionadoCard } from "./GrupoFusionadoCard";
import { GrupoFusionadoDetailsModal } from "./GrupoFusionadoDetailsModal";
import { EditarGrupoFusionadoModal } from "./EditarGrupoFusionadoModal";

interface Props {
  canManage?: boolean;
}

export function AdminEquipos({ canManage = true }: Props) {
  const {
    equipos,
    filteredEquipos,
    supervisores,
    empleadosPool,
    gruposFusionados,
    isLoading,
    searchTerm,
    setSearchTerm,
    estadoFilter,
    setEstadoFilter,
    createEquipo,
    updateEquipo,
    deleteEquipo,
    fusionarEquipos,
    editarGrupoFusionado,
    eliminarEquipoDelGrupo,
    eliminarGrupoFusionado,
    getOrigenEmpleado,
  } = useEquipos();

  const { formattedTime, formattedDate } = useClock();
  const [viewEquipo, setViewEquipo] = React.useState<Equipo | null>(null);
  const [editEquipo, setEditEquipo] = React.useState<Equipo | null>(null);
  const [deleteTarget, setDeleteTarget] = React.useState<Equipo | null>(null);
  const [isCreateOpen, setIsCreateOpen] = React.useState(false);
  const [activeTab, setActiveTab] = React.useState("unicos");
  const [isFusionOpen, setIsFusionOpen] = React.useState(false);
  const [viewGrupo, setViewGrupo] = React.useState<GrupoFusionado | null>(null);
  const [editGrupo, setEditGrupo] = React.useState<GrupoFusionado | null>(null);
  const [actionLoading, setActionLoading] = React.useState(false);
  const [successMsg, setSuccessMsg] = React.useState<string | null>(null);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (successMsg) {
      const t = setTimeout(() => setSuccessMsg(null), 3000);
      return () => clearTimeout(t);
    }
  }, [successMsg]);

  React.useEffect(() => {
    if (errorMsg) {
      const t = setTimeout(() => setErrorMsg(null), 4000);
      return () => clearTimeout(t);
    }
  }, [errorMsg]);

  const safeEquipos = equipos || [];
  const activos = safeEquipos.filter((e) => e.estado === "Activo").length;
  const miembros = safeEquipos.reduce(
    (t, e) => t + (e.miembros?.length || 0),
    0,
  );

  const handleCreate = async (input: any) => {
    setActionLoading(true);
    try {
      await createEquipo(input);
      setSuccessMsg("Equipo creado correctamente");
      setIsCreateOpen(false);
    } catch (err: any) {
      setErrorMsg(
        err?.response?.data?.message || "Error al crear el equipo",
      );
    } finally {
      setActionLoading(false);
    }
  };

  const handleUpdate = async (id: string, input: any) => {
    setActionLoading(true);
    try {
      await updateEquipo(id, input);
      setSuccessMsg("Equipo actualizado correctamente");
      setEditEquipo(null);
    } catch (err: any) {
      setErrorMsg(
        err?.response?.data?.message || "Error al actualizar el equipo",
      );
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    setActionLoading(true);
    try {
      await deleteEquipo(id);
      setSuccessMsg("Equipo eliminado correctamente");
      setDeleteTarget(null);
    } catch (err: any) {
      setErrorMsg(
        err?.response?.data?.message || "Error al eliminar el equipo",
      );
    } finally {
      setActionLoading(false);
    }
  };

  const handleFusionar = async (nombre: string, equipoIds: string[]) => {
    setActionLoading(true);
    try {
      await fusionarEquipos(nombre, equipoIds);
      setSuccessMsg("Equipos fusionados correctamente");
      setIsFusionOpen(false);
    } catch (err: any) {
      setErrorMsg(err?.response?.data?.message || "Error al fusionar equipos");
    } finally {
      setActionLoading(false);
    }
  };

  const handleEliminarGrupo = async (id: string) => {
    setActionLoading(true);
    try {
      await eliminarGrupoFusionado(id);
      setSuccessMsg("Grupo desfusionado correctamente");
    } catch {
      setErrorMsg("Error al eliminar el grupo");
    } finally {
      setActionLoading(false);
    }
  };

  const handleEditarGrupo = async (id: string, data: any) => {
    setActionLoading(true);
    try {
      await editarGrupoFusionado(id, data);
      setSuccessMsg("Grupo actualizado correctamente");
      setEditGrupo(null);
    } catch {
      setErrorMsg("Error al editar el grupo");
    } finally {
      setActionLoading(false);
    }
  };

  const handleEliminarEquipoDelGrupo = async (gid: string, eid: string) => {
    setActionLoading(true);
    try {
      await eliminarEquipoDelGrupo(gid, eid);
      setSuccessMsg("Equipo removido del grupo");
    } catch {
      setErrorMsg("Error al remover equipo del grupo");
    } finally {
      setActionLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-10 w-10 animate-spin text-[#004a99]" />
          <p className="text-sm font-bold uppercase tracking-widest text-slate-400">
            Cargando gestión de equipos...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative h-auto w-full animate-in fade-in space-y-6 bg-transparent p-4 font-inter duration-500 md:p-8">
      {/* Toasts */}
      {successMsg && (
        <div className="fixed top-6 right-6 z-50 flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-5 py-3 shadow-lg animate-in slide-in-from-top-2 duration-300 dark:border-emerald-800 dark:bg-emerald-950">
          <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
          <p className="text-sm font-bold text-emerald-700 dark:text-emerald-300">
            {successMsg}
          </p>
        </div>
      )}
      {errorMsg && (
        <div className="fixed top-6 right-6 z-50 flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 px-5 py-3 shadow-lg animate-in slide-in-from-top-2 duration-300 dark:border-red-800 dark:bg-red-950">
          <AlertCircle className="h-5 w-5 text-red-500 dark:text-red-400" />
          <p className="text-sm font-bold text-red-600 dark:text-red-300">
            {errorMsg}
          </p>
        </div>
      )}

      {/* HEADER */}
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-md border border-slate-200 bg-white px-5 py-4 text-left shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex min-w-0 items-center gap-4">
          <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-md bg-[#004a99] text-white shadow-sm md:flex">
            <UsersRound size={22} />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] font-black uppercase tracking-[0.22em] text-[#0061bd] dark:text-blue-300">
              Gestión operativa
            </p>
            <h1 className="mt-1 truncate text-2xl font-black uppercase leading-none text-[#004a99] md:text-3xl dark:text-white">
              Gestión de Equipos
            </h1>
            <p className="mt-1 text-sm font-medium text-slate-500 dark:text-slate-300">
              {canManage
                ? "Vista admin · todos los equipos y supervisores"
                : "Vista supervisor · lectura de equipos"}
            </p>
          </div>
        </div>
        <div className="text-right">
          <p
            suppressHydrationWarning
            className="text-2xl font-black leading-none tabular-nums text-[#004a99] md:text-3xl dark:text-white"
          >
            {formattedTime}
          </p>
          <p
            suppressHydrationWarning
            className="mt-1 text-[11px] font-bold capitalize text-slate-500 dark:text-slate-300"
          >
            {formattedDate}
          </p>
        </div>
      </header>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Kpi
          label="Total Equipos"
          value={safeEquipos.length}
          icon={UsersRound}
          color="text-blue-600 dark:text-blue-300"
          bg="bg-blue-50 dark:bg-blue-500/15"
        />
        <Kpi
          label="Activos"
          value={activos}
          icon={CheckCircle2}
          color="text-emerald-600 dark:text-emerald-300"
          bg="bg-emerald-50 dark:bg-emerald-500/15"
        />
        <Kpi
          label="Integrantes"
          value={miembros}
          icon={Users}
          color="text-cyan-600 dark:text-cyan-300"
          bg="bg-cyan-50 dark:bg-cyan-500/15"
        />
        <Kpi
          label="Grupos Fusionados"
          value={(gruposFusionados || []).length}
          icon={Merge}
          color="text-purple-600 dark:text-purple-300"
          bg="bg-purple-50 dark:bg-purple-500/15"
        />
      </div>

      {/* Filtros */}
      <DarkCard
        title="Filtros de Búsqueda"
        subtitle="Filtra equipos por nombre, código, supervisor o estado."
      >
        <div className="flex flex-wrap items-end gap-4">
          <div className="grid flex-1 grid-cols-1 gap-4 md:grid-cols-[1fr_200px]">
            <div className="space-y-1.5">
              <label className="text-[10px] font-black uppercase text-slate-500 dark:text-slate-300">
                Buscar equipo
              </label>
              <div className="relative">
                <Search
                  size={15}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <Input
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Buscar equipo, código o supervisor..."
                  className="h-10 w-full rounded-xl border-slate-200 bg-white pl-9 text-xs font-bold text-slate-900 shadow-sm focus:border-[#0061bd] focus:ring-[#0061bd]/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] font-black uppercase text-slate-500 dark:text-slate-300">
                Estado
              </label>
              <select
                value={estadoFilter}
                onChange={(e) => setEstadoFilter(e.target.value)}
                className="flex h-10 w-full items-center justify-between rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-900 shadow-sm focus:outline-none focus:ring-2 focus:ring-[#0061bd] dark:border-slate-700 dark:bg-slate-900 dark:text-white cursor-pointer"
              >
                <option value="todos">Todos los estados</option>
                <option value="Activo">Activo</option>
                <option value="Inactivo">Inactivo</option>
              </select>
            </div>
          </div>

          {canManage && (
            <div className="flex items-end gap-3">
              <button
                type="button"
                onClick={() => setIsCreateOpen(true)}
                className="flex h-10 items-center gap-2 rounded-full bg-[#004a99] px-5 text-[10px] font-black uppercase text-white shadow-sm transition hover:bg-[#0061bd]"
              >
                <PlusCircle size={15} /> Nuevo Equipo
              </button>
              <button
                type="button"
                onClick={() => setIsFusionOpen(true)}
                className="flex h-10 items-center gap-2 rounded-full bg-purple-600 px-5 text-[10px] font-black uppercase text-white shadow-sm transition hover:bg-purple-700"
              >
                <Merge size={15} /> Fusionar
              </button>
            </div>
          )}
        </div>
      </DarkCard>

      {/* TABS */}
      <Tabs
        defaultValue="unicos"
        value={activeTab}
        onValueChange={setActiveTab}
        className="space-y-4"
      >
        <TabsList className="rounded-lg bg-slate-100 dark:bg-slate-800">
          <TabsTrigger
            value="unicos"
            className="gap-2 rounded-md data-[state=active]:bg-white data-[state=active]:text-[#004a99] data-[state=active]:shadow-sm dark:data-[state=active]:bg-slate-900 dark:data-[state=active]:text-white"
          >
            <Users size={16} /> Equipos Únicos
          </TabsTrigger>
          <TabsTrigger
            value="grupos"
            className="gap-2 rounded-md data-[state=active]:bg-white data-[state=active]:text-[#004a99] data-[state=active]:shadow-sm dark:data-[state=active]:bg-slate-900 dark:data-[state=active]:text-white"
          >
            <Layers size={16} /> Grupos Fusionados
          </TabsTrigger>
        </TabsList>

        <TabsContent value="unicos" className="space-y-4">
          {(filteredEquipos || []).length === 0 ? (
            <EmptyState
              icon={ShieldCheck}
              title="Sin equipos encontrados"
              subtitle={
                searchTerm
                  ? "Intenta con otros filtros"
                  : "Crea tu primer equipo"
              }
            />
          ) : (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 2xl:grid-cols-3">
              {(filteredEquipos || []).map((equipo) => (
                <EquipoCard
                  key={equipo.id}
                  equipo={equipo}
                  canManage={canManage}
                  onView={() => setViewEquipo(equipo)}
                  onEdit={() => setEditEquipo(equipo)}
                  onDelete={() => setDeleteTarget(equipo)}
                />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="grupos" className="space-y-4">
          {(gruposFusionados || []).length === 0 ? (
            <EmptyState
              icon={Layers}
              title="No hay grupos fusionados"
              subtitle="Fusiona 2 o más equipos para crear un grupo"
            />
          ) : (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 2xl:grid-cols-3">
              {(gruposFusionados || []).map((grupo) => (
                <GrupoFusionadoCard
                  key={grupo.id}
                  grupo={grupo}
                  empleados={empleadosPool || []}
                  getOrigenEmpleado={getOrigenEmpleado}
                  canManage={canManage}
                  onVerDetalle={setViewGrupo}
                  onEditar={setEditGrupo}
                  onEliminar={handleEliminarGrupo}
                />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* MODALES */}
      <EquipoDetailsModal
        equipo={viewEquipo}
        isOpen={Boolean(viewEquipo)}
        onClose={() => setViewEquipo(null)}
      />

      <EquipoFormModal
        key="create-equipo"
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        supervisores={supervisores || []}
        empleados={empleadosPool || []}
        equipos={safeEquipos}
        onSave={handleCreate}
      />

      <EquipoFormModal
        key={editEquipo?.id ?? "edit-equipo"}
        isOpen={Boolean(editEquipo)}
        onClose={() => setEditEquipo(null)}
        equipo={editEquipo}
        supervisores={supervisores || []}
        empleados={empleadosPool || []}
        equipos={safeEquipos}
        onSave={(input) => {
          if (editEquipo) handleUpdate(editEquipo.id, input);
        }}
      />

      <EquipoDeleteConfirmModal
        equipo={deleteTarget}
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) handleDelete(deleteTarget.id);
        }}
      />

      <FusionarEquiposModal
        isOpen={isFusionOpen}
        onClose={() => setIsFusionOpen(false)}
        equipos={safeEquipos}
        onFusionar={(nombre, equipoIds) => {
          handleFusionar(nombre, equipoIds);
        }}
      />

      <GrupoFusionadoDetailsModal
        grupo={viewGrupo}
        empleados={empleadosPool || []}
        getOrigenEmpleado={getOrigenEmpleado}
        isOpen={Boolean(viewGrupo)}
        onClose={() => setViewGrupo(null)}
      />

      <EditarGrupoFusionadoModal
        isOpen={Boolean(editGrupo)}
        onClose={() => setEditGrupo(null)}
        grupo={editGrupo}
        equipos={safeEquipos}
        supervisores={supervisores || []}
        onGuardar={(id, data) => handleEditarGrupo(id, data)}
        onEliminarEquipo={handleEliminarEquipoDelGrupo}
        onEliminarGrupo={handleEliminarGrupo}
      />
    </div>
  );
}

function Kpi({
  label,
  value,
  icon: Icon,
  color,
  bg,
}: {
  label: string;
  value: number;
  icon: React.ElementType;
  color: string;
  bg: string;
}) {
  return (
    <Card className="group rounded-md border-none bg-white shadow-lg transition-all hover:-translate-y-0.5 hover:shadow-xl dark:bg-[#0b1120]">
      <CardContent className="p-5 text-left">
        <div className="flex justify-between items-start mb-3">
          <span className="text-xs md:text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider leading-none">
            {label}
          </span>
          <div
            className={`p-2 rounded-xl ${bg} transition-transform group-hover:scale-110 flex items-center justify-center shrink-0`}
          >
            <Icon size={16} className={color} />
          </div>
        </div>
        <p className="text-4xl font-black text-slate-800 dark:text-slate-200 tracking-tighter leading-none mb-2">
          {value}
        </p>
      </CardContent>
    </Card>
  );
}

function EmptyState({
  icon: Icon,
  title,
  subtitle,
}: {
  icon: React.ElementType;
  title: string;
  subtitle: string;
}) {
  return (
    <div className="flex min-h-64 flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-white text-center shadow-sm dark:border-slate-700 dark:bg-slate-900">
      <Icon size={40} className="text-slate-300 dark:text-slate-600" />
      <p className="mt-3 text-sm font-black uppercase text-slate-600 dark:text-slate-300">
        {title}
      </p>
      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
        {subtitle}
      </p>
    </div>
  );
}
