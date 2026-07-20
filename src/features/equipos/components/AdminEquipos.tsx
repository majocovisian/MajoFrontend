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
  // ✅ TODOS LOS DATOS VIENEN DEL HOOK (YA CARGADOS Y SEGUROS)
  const {
    equipos,
    filteredEquipos,
    supervisores,
    empleadosPool,
    campanias,
    gruposFusionados,
    isLoading,
    searchTerm,
    setSearchTerm,
    campaniaFilter,
    setCampaniaFilter,
    estadoFilter,
    setEstadoFilter,
    createEquipo,
    updateEquipo,
    deleteEquipo,
    fusionarEquipos,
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

  // Placeholders para funciones pendientes de implementar en backend
  const editarGrupoFusionado = async (id: string, data: any) =>
    console.log("Editar:", id, data);
  const eliminarEquipoDelGrupo = async (gid: string, eid: string) =>
    console.log("Eliminar eq:", gid, eid);

  // KPIs seguros
  const safeEquipos = equipos || [];
  const activos = safeEquipos.filter((e) => e.estado === "Activo").length;
  const miembros = safeEquipos.reduce(
    (t, e) => t + (e.miembros?.length || 0),
    0,
  );

  if (isLoading)
    return (
      <div className="p-8 text-center font-bold text-[#004a99]">
        Cargando gestión de equipos...
      </div>
    );

  return (
    <div className="relative min-h-screen w-full animate-in fade-in duration-500 space-y-6 bg-slate-50 p-4 font-inter dark:bg-[#0b0f19] md:p-6 xl:p-8">
      {/* HEADER */}
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-md border border-slate-200 bg-white px-5 py-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex min-w-0 items-center gap-4">
          <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-md bg-[#004a99] text-white shadow-sm md:flex">
            <UsersRound size={22} />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] font-black uppercase tracking-[0.22em] text-[#0061bd]">
              Gestión operativa
            </p>
            <h1 className="mt-1 truncate text-2xl font-black uppercase leading-none text-[#004a99] md:text-3xl">
              Gestión de equipos
            </h1>
            <p className="mt-1 text-sm font-medium text-slate-500">
              {canManage
                ? "Vista admin · todos los equipos y supervisores"
                : "Vista supervisor · lectura de equipos"}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          {canManage && (
            <>
              <Button
                className="rounded-md bg-[#004a99] font-black uppercase text-white hover:bg-[#0061bd]"
                onClick={() => setIsCreateOpen(true)}
              >
                <PlusCircle size={16} /> Nuevo equipo
              </Button>
              <Button
                className="rounded-md bg-[#004a99] font-black uppercase text-white hover:bg-[#0061bd]"
                onClick={() => setIsFusionOpen(true)}
              >
                <Merge size={16} className="mr-2" /> Fusionar equipos
              </Button>
            </>
          )}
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

      {/* KPI Cards */}
      <div className="grid grid-cols-4 gap-4">
        <Kpi label="Equipos" value={safeEquipos.length} />
        <Kpi label="Activos" value={activos} />
        <Kpi label="Integrantes" value={miembros} />
        <Kpi
          label="Equipos agrupados"
          value={(gruposFusionados || []).length}
        />
      </div>

      {/* Filtros */}
      <section className="rounded-md border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="grid gap-3 lg:grid-cols-[1fr_180px_190px]">
          <div className="relative">
            <Search
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <Input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar equipo, código o supervisor..."
              className="h-10 rounded-md pl-9"
            />
          </div>
          <Select value={campaniaFilter} onValueChange={setCampaniaFilter}>
            <SelectTrigger className="h-10 w-full rounded-md">
              <SelectValue placeholder="Todas las campañas" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todas">Todas las campañas</SelectItem>
              {(campanias || []).map((c) => (
                <SelectItem key={c} value={c}>
                  {c}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={estadoFilter} onValueChange={setEstadoFilter}>
            <SelectTrigger className="h-10 w-full rounded-md">
              <SelectValue placeholder="Todos los estados" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todos los estados</SelectItem>
              <SelectItem value="Activo">Activo</SelectItem>
              <SelectItem value="En Pausa">En Pausa</SelectItem>
              <SelectItem value="Reestructuración">Reestructuración</SelectItem>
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
        <TabsList className="bg-slate-100 dark:bg-slate-800">
          <TabsTrigger value="unicos" className="gap-2">
            <Users size={16} /> Equipos únicos
          </TabsTrigger>
          <TabsTrigger value="grupos" className="gap-2">
            <Layers size={16} /> Grupos de equipos
          </TabsTrigger>
        </TabsList>

        <TabsContent value="unicos" className="space-y-4">
          {(filteredEquipos || []).length === 0 ? (
            <div className="flex min-h-64 flex-col items-center justify-center rounded-md border border-dashed border-slate-200 bg-white text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <ShieldCheck size={34} className="text-slate-300" />
              <p className="mt-3 text-sm font-black uppercase text-slate-500">
                Sin equipos encontrados
              </p>
            </div>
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
            <div className="flex min-h-64 flex-col items-center justify-center rounded-md border border-dashed border-slate-200 bg-white text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <Layers size={34} className="text-slate-300" />
              <p className="mt-3 text-sm font-black uppercase text-slate-500">
                No hay grupos fusionados
              </p>
            </div>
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
                  onEliminar={eliminarGrupoFusionado}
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
        campanias={campanias || []}
        supervisores={supervisores || []}
        empleados={empleadosPool || []}
        equipos={safeEquipos}
        onSave={(input) => {
          createEquipo(input);
          setIsCreateOpen(false);
        }}
      />

      <EquipoFormModal
        key={editEquipo?.id ?? "edit-equipo"}
        isOpen={Boolean(editEquipo)}
        onClose={() => setEditEquipo(null)}
        equipo={editEquipo}
        campanias={campanias || []}
        supervisores={supervisores || []}
        empleados={empleadosPool || []}
        equipos={safeEquipos}
        onSave={(input) => {
          if (editEquipo) updateEquipo(editEquipo.id, input);
          setEditEquipo(null);
        }}
      />

      <EquipoDeleteConfirmModal
        equipo={deleteTarget}
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteEquipo(deleteTarget.id);
          setDeleteTarget(null);
        }}
      />

      <FusionarEquiposModal
        isOpen={isFusionOpen}
        onClose={() => setIsFusionOpen(false)}
        equipos={safeEquipos}
        supervisores={supervisores || []}
        onFusionar={(nombre, ids) => {
          fusionarEquipos({ nombre, supervisoresIds: ids });
          setIsFusionOpen(false);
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
        onGuardar={editarGrupoFusionado}
        onEliminarEquipo={eliminarEquipoDelGrupo}
        onEliminarGrupo={eliminarGrupoFusionado}
      />
    </div>
  );
}

function Kpi({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex min-h-24 items-center justify-between rounded-md border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div>
        <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
          {label}
        </p>
        <p className="mt-1 text-3xl font-black text-slate-900 dark:text-white">
          {value}
        </p>
      </div>
      <div className="flex h-11 w-11 items-center justify-center rounded-md bg-[#004a99]/10 text-[#004a99]">
        <UsersRound size={22} />
      </div>
    </div>
  );
}
