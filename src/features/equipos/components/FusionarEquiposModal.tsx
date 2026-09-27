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
import type { Equipo } from "@/types/equipo.types";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  equipos: Equipo[];
  onFusionar: (nombre: string, equipoIds: string[]) => void;
}

export function FusionarEquiposModal({
  isOpen,
  onClose,
  equipos,
  onFusionar,
}: Props) {
  const [nombreGrupo, setNombreGrupo] = React.useState("");
  const [selectedEquipoIds, setSelectedEquipoIds] = React.useState<Set<string>>(
    new Set(),
  );

  const handleClose = () => {
    setNombreGrupo("");
    setSelectedEquipoIds(new Set());
    onClose();
  };

  const toggleEquipo = (equipoId: string) => {
    const newSet = new Set(selectedEquipoIds);
    if (newSet.has(equipoId)) {
      newSet.delete(equipoId);
    } else {
      newSet.add(equipoId);
    }
    setSelectedEquipoIds(newSet);
  };

  const handleSubmit = () => {
    if (nombreGrupo.trim() && selectedEquipoIds.size >= 2) {
      onFusionar(nombreGrupo, Array.from(selectedEquipoIds));
      handleClose();
    }
  };

  // ✅ CORRECCIÓN: Solo mostrar equipos Activos (antes filtraba por "Reestructuración")
  const equiposDisponibles = React.useMemo(() => {
    return (equipos || []).filter((e) => e.estado === "Activo");
  }, [equipos]);

  const equiposSeleccionados = React.useMemo(() => {
    return equiposDisponibles.filter((e) => selectedEquipoIds.has(e.id));
  }, [equiposDisponibles, selectedEquipoIds]);

  const totalMiembros = equiposSeleccionados.reduce(
    (total, eq) => total + (eq.miembros?.length || 0),
    0,
  );

  const isValid = nombreGrupo.trim() !== "" && selectedEquipoIds.size >= 2;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className="w-[min(600px,calc(100vw-2rem))]! max-w-[min(600px,calc(100vw-2rem))]! overflow-hidden rounded-2xl border border-slate-200 bg-white p-0 shadow-2xl dark:border-slate-700 dark:bg-slate-900">
        <DialogHeader className="border-b border-slate-100 bg-slate-50 px-6 py-4 text-left dark:border-slate-700 dark:bg-slate-900">
          <DialogTitle className="flex items-center gap-2 text-lg font-black uppercase text-[#004a99] dark:text-[#5C9DFF]">
            <Merge size={20} />
            Fusionar Equipos
          </DialogTitle>
          <DialogDescription className="text-sm text-slate-500 dark:text-slate-400">
            Selecciona 2 o más equipos activos para fusionarlos en un grupo
            unificado.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5 p-6">
          {/* Nombre del Grupo */}
          <div>
            <Label className="mb-2 block text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-300">
              Nombre del grupo fusionado
            </Label>
            <Input
              value={nombreGrupo}
              onChange={(e) => setNombreGrupo(e.target.value)}
              placeholder="Ej: Equipo Unificado Ventas"
              className="h-10 rounded-xl text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
          </div>

          {/* Lista de Equipos */}
          <div>
            <Label className="mb-2 block text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-300">
              Seleccionar equipos (mínimo 2)
            </Label>
            <div className="max-h-72 space-y-2 overflow-y-auto rounded-xl border border-slate-200 p-2 dark:border-slate-800 dark:bg-slate-900">
              {equiposDisponibles.length === 0 ? (
                <p className="py-4 text-center text-sm font-bold text-slate-500 dark:text-slate-400">
                  No hay equipos activos disponibles para fusionar.
                </p>
              ) : (
                equiposDisponibles.map((equipo) => {
                  const isSelected = selectedEquipoIds.has(equipo.id);
                  const miembrosCount = equipo.miembros?.length ?? 0;
                  const supervisorNombre =
                    equipo.supervisor?.nombre || "Sin Asignar";

                  return (
                    <button
                      key={equipo.id}
                      type="button"
                      onClick={() => toggleEquipo(equipo.id)}
                      className={`flex w-full items-center justify-between rounded-xl border p-3 transition-all ${
                        isSelected
                          ? "border-[#004a99] bg-[#004a99]/10 dark:border-[#5C9DFF] dark:bg-[#5C9DFF]/10"
                          : "border-slate-200 hover:border-[#004a99]/30 dark:border-slate-700 dark:hover:border-[#5C9DFF]/30 dark:bg-slate-800"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                            isSelected
                              ? "bg-[#004a99] text-white"
                              : "bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500"
                          }`}
                        >
                          {isSelected ? (
                            <Check size={16} />
                          ) : (
                            <UsersRound size={16} />
                          )}
                        </div>
                        <div className="text-left">
                          <p className="text-sm font-black text-slate-900 dark:text-white">
                            {supervisorNombre}
                          </p>
                          <p className="mt-0.5 flex items-center gap-1.5 text-xs font-bold text-slate-500 dark:text-slate-400">
                            <span className="inline-flex items-center rounded-full bg-[#004a99]/10 px-2 py-0.5 text-xs font-black uppercase text-[#004a99] dark:bg-[#5C9DFF]/20 dark:text-[#5C9DFF]">
                              {equipo.nombre}
                            </span>
                            <span>·</span>
                            <span>{miembrosCount} integrantes</span>
                          </p>
                        </div>
                      </div>
                      {isSelected && (
                        <X
                          size={16}
                          className="shrink-0 text-slate-400 hover:text-red-500 dark:text-slate-500 dark:hover:text-red-400"
                        />
                      )}
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Resumen de Fusión */}
          {selectedEquipoIds.size >= 2 && (
            <div className="rounded-2xl border border-[#004a99]/20 bg-[#004a99]/5 p-4 dark:border-[#5C9DFF]/30 dark:bg-[#5C9DFF]/10">
              <p className="text-[10px] font-black uppercase tracking-widest text-[#004a99] dark:text-[#5C9DFF]">
                Resumen de fusión
              </p>
              <div className="mt-2 flex items-center gap-4">
                <div>
                  <p className="text-2xl font-black text-[#004a99] dark:text-[#5C9DFF]">
                    {selectedEquipoIds.size}
                  </p>
                  <p className="text-xs font-bold uppercase text-slate-500 dark:text-slate-400">
                    Equipos
                  </p>
                </div>
                <div className="h-8 w-px bg-[#004a99]/20 dark:bg-[#5C9DFF]/30" />
                <div>
                  <p className="text-2xl font-black text-[#004a99] dark:text-[#5C9DFF]">
                    {totalMiembros}
                  </p>
                  <p className="text-xs font-bold uppercase text-slate-500 dark:text-slate-400">
                    Integrantes
                  </p>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {equiposSeleccionados.map((eq) => (
                  <span
                    key={eq.id}
                    className="inline-flex items-center rounded-full border border-[#004a99]/20 bg-white px-2.5 py-0.5 text-xs font-black uppercase text-[#004a99] dark:border-[#5C9DFF]/30 dark:bg-slate-900 dark:text-[#5C9DFF]"
                  >
                    {eq.nombre}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-2 border-t border-slate-100 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-900/50">
          <Button
            variant="outline"
            className="h-11 rounded-xl px-5 text-sm font-bold dark:border-slate-700 dark:text-white dark:hover:bg-slate-800"
            onClick={handleClose}
          >
            Cancelar
          </Button>
          <Button
            className="h-11 rounded-xl bg-[#004a99] px-6 text-sm font-black uppercase text-white hover:bg-[#0061bd]"
            onClick={handleSubmit}
            disabled={!isValid}
          >
            <Merge size={15} className="mr-2" />
            Fusionar Equipos
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
