// src/features/equipos/components/FusionarEquiposModal.tsx
"use client";

import * as React from "react";
import { Merge, UsersRound, Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { SupervisorEquipo, Equipo } from "@/types/equipo.types";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  equipos: Equipo[];
  supervisores: SupervisorEquipo[];
  onFusionar: (nombre: string, supervisoresIds: string[]) => void;
}

export function FusionarEquiposModal({
  isOpen,
  onClose,
  equipos,
  supervisores,
  onFusionar,
}: Props) {
  const [nombreGrupo, setNombreGrupo] = React.useState("");
  const [selectedSupervisores, setSelectedSupervisores] = React.useState<
    Set<string>
  >(new Set());

  const handleClose = () => {
    setNombreGrupo("");
    setSelectedSupervisores(new Set());
    onClose();
  };

  const toggleSupervisor = (supervisorId: string) => {
    const newSet = new Set(selectedSupervisores);
    if (newSet.has(supervisorId)) {
      newSet.delete(supervisorId);
    } else {
      newSet.add(supervisorId);
    }
    setSelectedSupervisores(newSet);
  };

  const handleSubmit = () => {
    if (nombreGrupo.trim() && selectedSupervisores.size >= 2) {
      onFusionar(nombreGrupo, Array.from(selectedSupervisores));
      handleClose();
    }
  };

  // ✅ PROTECCIÓN CONTRA SUPERVISORES NULOS EN EQUIPOS
  const equiposSeleccionados = React.useMemo(() => {
    return (equipos || []).filter(
      (equipo) =>
        equipo.supervisor?.id && selectedSupervisores.has(equipo.supervisor.id),
    );
  }, [equipos, selectedSupervisores]);

  // ✅ PROTECCIÓN CONTRA MIEMBROS NULOS
  const totalEmpleados = equiposSeleccionados.reduce(
    (total, equipo) => total + (equipo.miembros?.length || 0),
    0,
  );

  const isValid = nombreGrupo.trim() !== "" && selectedSupervisores.size >= 2;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className="w-[min(600px,calc(100vw-2rem))]! max-w-[min(600px,calc(100vw-2rem))]! overflow-hidden rounded-md p-0">
        <DialogHeader className="border-b border-slate-200 bg-slate-50 px-6 py-4 text-left dark:border-slate-800 dark:bg-slate-900">
          <DialogTitle className="flex items-center gap-2 text-lg font-black uppercase text-[#004a99]">
            <Merge size={20} />
            Fusionar equipos
          </DialogTitle>
          <DialogDescription>
            Selecciona 2 o más supervisores para fusionar sus equipos en un
            grupo.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5 p-6">
          <div>
            <Label className="mb-2 block text-[10px] font-black uppercase tracking-widest text-slate-400">
              Nombre del grupo fusionado
            </Label>
            <Input
              value={nombreGrupo}
              onChange={(e) => setNombreGrupo(e.target.value)}
              placeholder="Ej: Equipo Unificado Ventas"
              className="rounded-md"
            />
          </div>

          <div>
            <Label className="mb-2 block text-[10px] font-black uppercase tracking-widest text-slate-400">
              Seleccionar supervisores (mínimo 2)
            </Label>
            <div className="max-h-64 space-y-2 overflow-y-auto rounded-md border border-slate-200 p-2 dark:border-slate-800">
              {(supervisores || []).map((supervisor) => {
                // ✅ BÚSQUEDA SEGURA DE EQUIPO POR SUPERVISOR
                const equipoDelSupervisor = (equipos || []).find(
                  (e) => e.supervisor?.id === supervisor.id,
                );
                const isSelected = selectedSupervisores.has(supervisor.id);
                const miembrosCount =
                  equipoDelSupervisor?.miembros?.length ?? 0;

                return (
                  <button
                    key={supervisor.id}
                    type="button"
                    onClick={() => toggleSupervisor(supervisor.id)}
                    className={`flex w-full items-center justify-between rounded-md border p-3 transition-all ${
                      isSelected
                        ? "border-[#004a99] bg-[#004a99]/5"
                        : "border-slate-200 hover:border-[#004a99]/30 dark:border-slate-800"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`flex h-8 w-8 items-center justify-center rounded-md ${
                          isSelected
                            ? "bg-[#004a99] text-white"
                            : "bg-slate-100 text-slate-400"
                        }`}
                      >
                        {isSelected ? (
                          <Check size={16} />
                        ) : (
                          <UsersRound size={16} />
                        )}
                      </div>
                      <div className="text-left">
                        <p className="text-sm font-black uppercase">
                          {supervisor.nombre}
                        </p>
                        <p className="text-[10px] font-bold text-slate-500">
                          Equipo: {equipoDelSupervisor?.nombre ?? "Sin equipo"}{" "}
                          · {miembrosCount} integrantes
                        </p>
                      </div>
                    </div>
                    {isSelected && (
                      <X
                        size={16}
                        className="text-slate-400 hover:text-red-500"
                      />
                    )}
                  </button>
                );
              })}

              {/* ✅ MENSAJE CUANDO NO HAY SUPERVISORES */}
              {(!supervisores || supervisores.length === 0) && (
                <p className="py-4 text-center text-xs font-bold text-slate-500">
                  No hay supervisores disponibles para fusionar.
                </p>
              )}
            </div>
          </div>

          {selectedSupervisores.size >= 2 && (
            <div className="rounded-md bg-[#004a99]/5 p-3">
              <p className="text-xs font-black uppercase text-[#004a99]">
                Resumen de fusión
              </p>
              <p className="mt-1 text-sm">
                <span className="font-bold">{selectedSupervisores.size}</span>{" "}
                equipos · <span className="font-bold">{totalEmpleados}</span>{" "}
                integrantes
              </p>
            </div>
          )}
        </div>

        <div className="flex justify-end gap-2 border-t border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900">
          <Button
            variant="outline"
            className="rounded-md font-bold"
            onClick={handleClose}
          >
            Cancelar
          </Button>
          <Button
            className="rounded-md bg-[#004a99] font-black uppercase text-white hover:bg-[#0061bd]"
            onClick={handleSubmit}
            disabled={!isValid}
          >
            <Merge size={16} className="mr-2" />
            Fusionar equipos
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
