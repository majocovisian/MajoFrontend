"use client";

import * as React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { useClock } from "@/hooks/use-clock";

import { useEquipos } from "../hooks/useEquipos";
import type { EmpleadoEquipo } from "@/types/equipo.types";

import { EquipoFilters } from "./EquipoFilters";
import { EquiposTable } from "./EquiposTable";
import { EquipoViewModal } from "./EquipoViewModal";
import { EquipoEditModal, EquipoAsignacionModal, EquipoDeleteModal } from "./EquipoAsignacionModal";

export function SupervisorEquipos() {
  const {
    supervisores,
    filteredData,
    selectedSupervisor, setSelectedSupervisor,
    statusFilter, setStatusFilter,
    searchTerm, setSearchTerm,
    updateEmployee,
    deleteEmployee,
    changeSupervisor,
  } = useEquipos();

  const { formattedTime, formattedDate } = useClock();

  // Modals state
  const [viewEmp, setViewEmp] = React.useState<EmpleadoEquipo | null>(null);
  const [editEmp, setEditEmp] = React.useState<EmpleadoEquipo | null>(null);
  const [supervisorEmp, setSupervisorEmp] = React.useState<EmpleadoEquipo | null>(null);
  const [deleteEmp, setDeleteEmp] = React.useState<EmpleadoEquipo | null>(null);

  return (
    <div className="relative min-h-screen w-full font-inter p-4 md:p-8 space-y-8 bg-transparent animate-in fade-in duration-500">

      {/* Modales */}
      {viewEmp && <EquipoViewModal emp={viewEmp} onClose={() => setViewEmp(null)} />}
      {editEmp && (
        <EquipoEditModal
          emp={editEmp}
          onClose={() => setEditEmp(null)}
          onSave={(updated) => { updateEmployee({ id: editEmp.id, ...updated }); setEditEmp(null); }}
        />
      )}
      {supervisorEmp && (
        <EquipoAsignacionModal
          emp={supervisorEmp}
          supervisores={supervisores}
          onClose={() => setSupervisorEmp(null)}
          onSave={(newSup) => { changeSupervisor(supervisorEmp.id, newSup); setSupervisorEmp(null); }}
        />
      )}
      {deleteEmp && (
        <EquipoDeleteModal
          emp={deleteEmp}
          onClose={() => setDeleteEmp(null)}
          onConfirm={() => { deleteEmployee(deleteEmp.id); setDeleteEmp(null); }}
        />
      )}

      {/* HEADER */}
      <header className="flex flex-wrap justify-between items-start gap-4 pb-4 border-b border-slate-200">
        <div className="space-y-1">
          <h1 className="text-3xl font-black tracking-tighter uppercase text-[#004a99] leading-none">
            Gestión de Equipos
          </h1>
          <p className="text-sm text-slate-500 font-medium">
            Asignación de equipos — <span className="font-black text-[#0061bd]">Supervisor</span>
          </p>
        </div>
        <div className="text-right">
          <p className="text-3xl font-black text-[#004a99] leading-none tabular-nums">{formattedTime}</p>
          <p className="text-[11px] font-bold text-black mt-1 capitalize">{formattedDate}</p>
        </div>
      </header>

      <Card className="bg-white/85 backdrop-blur-xl border border-white/30 shadow-2xl rounded-2xl overflow-hidden">
        <CardContent className="p-6 md:p-8 space-y-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-200 pb-4">
            <h2 className="text-xl font-bold text-slate-900 tracking-tight">Asignar Equipos por Supervisor</h2>
          </div>

          <div className="max-w-6xl mx-auto space-y-8 relative z-10">
            <EquipoFilters
              supervisores={supervisores}
              selectedSupervisor={selectedSupervisor}
              onSupervisorChange={setSelectedSupervisor}
              statusFilter={statusFilter}
              onStatusFilterChange={setStatusFilter}
              searchTerm={searchTerm}
              onSearchChange={setSearchTerm}
            />

            <EquiposTable
              filteredData={filteredData}
              selectedSupervisor={selectedSupervisor}
              onView={(emp) => setViewEmp(emp)}
              onEdit={(emp) => setEditEmp(emp)}
              onDelete={(emp) => setDeleteEmp(emp)}
              onChangeSupervisor={(emp) => setSupervisorEmp(emp)}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
