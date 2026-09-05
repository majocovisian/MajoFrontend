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
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
    <div className="relative min-h-screen w-full animate-in fade-in duration-500 space-y-6 bg-slate-50 p-4 font-inter dark:bg-[#0b0f19] md:p-6 xl:p-8">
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
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white px-6 py-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex min-w-0 items-center gap-4">
          <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#004a99] text-white shadow-md md:flex">
            <UsersRound size={24} />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] font-black uppercase tracking-[0.22em] text-[#0061bd] dark:text-sky-400">
              Gestión operativa
            </p>
            <h1 className="mt-0.5 truncate text-2xl font-black uppercase leading-none text-[#004a99] dark:text-white md:text-3xl">
              Gestión de Equipos
            </h1>
            <p className="mt-1 text-xs font-medium text-slate-500 dark:text-slate-400">
              {canManage
                ? "Vista admin · todos los equipos y supervisores"
                : "Vista supervisor · lectura de equipos"}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {canManage && (
            <>
              <Button
                className="h-10 rounded-lg bg-[#004a99] text-[10px] font-black uppercase text-white hover:bg-[#003a7a] dark:bg-sky-600 dark:hover:bg-sky-700"
                onClick={() => setIsCreateOpen(true)}
              >
                <PlusCircle size={15} className="mr-2" /> Nuevo Equipo
              </Button>
              <Button
                className="h-10 rounded-lg bg-purple-600 text-[10px] font-black uppercase text-white hover:bg-purple-700 dark:bg-purple-700 dark:hover:bg-purple-800"
                onClick={() => setIsFusionOpen(true)}
              >
                <Merge size={15} className="mr-2" /> Fusionar
              </Button>
            </>
          )}
          <div className="text-right">
            <p
              suppressHydrationWarning
              className="text-2xl font-black leading-none tabular-nums text-[#004a99] dark:text-white md:text-3xl"
            >
              {formattedTime}
            </p>
            <p
              suppressHydrationWarning
              className="mt-1 text-[11px] font-bold capitalize text-slate-500 dark:text-slate-400"
            >
              {formattedDate}
            </p>
          </div>
        </div>
      </header>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <Kpi
          label="Total Equipos"
          value={safeEquipos.length}
          icon={<UsersRound size={20} />}
          colorClass="bg-[#004a99] dark:bg-sky-600"
        />
        <Kpi
          label="Activos"
          value={activos}
          icon={<CheckCircle2 size={20} />}
          colorClass="bg-emerald-500 dark:bg-emerald-600"
        />
        <Kpi
          label="Integrantes"
          value={miembros}
          icon={<Users size={20} />}
          colorClass="bg-[#00a3e0] dark:bg-sky-500"
        />
        <Kpi
          label="Grupos Fusionados"
          value={(gruposFusionados || []).length}
          icon={<Merge size={20} />}
          colorClass="bg-purple-500 dark:bg-purple-600"
        />
      </div>

      {/* Filtros */}
      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="grid gap-3 lg:grid-cols-[1fr_190px]">
          <div className="relative">
            <Search
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500"
            />
            <Input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar equipo, código o supervisor..."
              className="h-10 rounded-lg pl-9 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:placeholder:text-slate-500"
            />
          </div>
          <Select value={estadoFilter} onValueChange={setEstadoFilter}>
            <SelectTrigger className="h-10 w-full rounded-lg dark:border-slate-700 dark:bg-slate-950 dark:text-white">
              <SelectValue placeholder="Todos los estados" />
            </SelectTrigger>
            <SelectContent className="dark:border-slate-700 dark:bg-slate-950">
              <SelectItem
                value="todos"
                className="dark:text-white dark:focus:bg-slate-800"
              >
                Todos los estados
              </SelectItem>
              <SelectItem
                value="Activo"
                className="dark:text-white dark:focus:bg-slate-800"
              >
                Activo
              </SelectItem>
              <SelectItem
                value="Inactivo"
                className="dark:text-white dark:focus:bg-slate-800"
              >
                Inactivo
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
      </section>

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
  icon,
  colorClass,
}: {
  label: string;
  value: number;
  icon: React.ReactNode;
  colorClass: string;
}) {
  return (
    <div className="flex min-h-24 items-center justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-all hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
      <div>
        <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">
          {label}
        </p>
        <p className="mt-1 text-3xl font-black text-slate-900 dark:text-white">
          {value}
        </p>
      </div>
      <div
        className={`flex h-11 w-11 items-center justify-center rounded-lg text-white shadow-sm ${colorClass}`}
      >
        {icon}
      </div>
    </div>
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
    <div className="flex min-h-64 flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white text-center shadow-sm dark:border-slate-700 dark:bg-slate-900">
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
