// src/features/equipos/components/EditarGrupoFusionadoModal.tsx
"use client";

import * as React from "react";
import { Merge, UsersRound, PlusCircle, Trash2 } from "lucide-react";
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
import type {
  GrupoFusionado,
  Equipo,
  SupervisorEquipo,
} from "@/types/equipo.types";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  grupo: GrupoFusionado | null;
  equipos: Equipo[];
  supervisores: SupervisorEquipo[];
  onGuardar: (
    grupoId: string,
    nuevoNombre: string,
    supervisoresIds: string[],
  ) => void;
  onEliminarEquipo: (grupoId: string, equipoId: string) => void;
  onEliminarGrupo: (grupoId: string) => void;
}

interface EquipoItem {
  supervisorId: string;
  supervisorNombre: string;
  equipoId: string;
  equipoNombre: string;
  empleadosIds: string[]; // Mantenido como string para consistencia con el form
}

export function EditarGrupoFusionadoModal({
  isOpen,
  onClose,
  grupo,
  equipos,
  supervisores,
  onGuardar,
  onEliminarGrupo,
}: Props) {
  const [nombreGrupo, setNombreGrupo] = React.useState("");
  const [equiposEnGrupo, setEquiposEnGrupo] = React.useState<EquipoItem[]>([]);
  const [equiposDisponibles, setEquiposDisponibles] = React.useState<
    EquipoItem[]
  >([]);

  // ✅ SINCRONIZACIÓN SEGURA CON PROTECCIÓN DE NULLS
  React.useEffect(() => {
    if (!grupo || !isOpen) return;

    setNombreGrupo(grupo.nombre || "");

    // Mapeo seguro de equipos actuales
    const actuales: EquipoItem[] = (grupo.equiposOriginales || []).map(
      (eq) => ({
        supervisorId: eq.supervisorId || "",
        supervisorNombre: eq.supervisorNombre || "Sin Supervisor",
        equipoId: eq.equipoId || "",
        equipoNombre: eq.equipoNombre || "Equipo Desconocido",
        empleadosIds: (eq.empleadosIds || []).map(String),
      }),
    );
    setEquiposEnGrupo(actuales);

    // Mapeo seguro de equipos disponibles
    const idsEnGrupo = new Set(actuales.map((eq) => eq.equipoId));
    const disponibles: EquipoItem[] = (equipos || [])
      .filter((eq) => !idsEnGrupo.has(eq.id))
      .map((eq) => {
        // ✅ BÚSQUEDA SEGURA DE SUPERVISOR
        const supervisor = (supervisores || []).find(
          (s) => s.id === eq.supervisor?.id,
        );

        return {
          supervisorId: eq.supervisor?.id || "",
          supervisorNombre:
            supervisor?.nombre || eq.supervisor?.nombre || "Sin Supervisor",
          equipoId: eq.id,
          equipoNombre: eq.nombre,
          empleadosIds: (eq.miembros || []).map((m) => String(m.id)),
        };
      });
    setEquiposDisponibles(disponibles);
  }, [grupo, isOpen, equipos, supervisores]);

  if (!grupo) return null;

  const handleQuitarDelGrupo = (equipoId: string) => {
    const equipoToMove = equiposEnGrupo.find((eq) => eq.equipoId === equipoId);
    if (equipoToMove) {
      setEquiposEnGrupo((prev) =>
        prev.filter((eq) => eq.equipoId !== equipoId),
      );
      setEquiposDisponibles((prev) => [...prev, equipoToMove]);
    }
  };

  const handleAgregarAlGrupo = (equipoId: string) => {
    const equipoToMove = equiposDisponibles.find(
      (eq) => eq.equipoId === equipoId,
    );
    if (equipoToMove) {
      setEquiposDisponibles((prev) =>
        prev.filter((eq) => eq.equipoId !== equipoId),
      );
      setEquiposEnGrupo((prev) => [...prev, equipoToMove]);
    }
  };

  const handleSubmit = () => {
    if (nombreGrupo.trim() && equiposEnGrupo.length >= 1) {
      const supervisoresIds = equiposEnGrupo
        .map((eq) => eq.supervisorId)
        .filter(Boolean);
      onGuardar(grupo.id, nombreGrupo, supervisoresIds);
      onClose();
    }
  };

  const handleEliminarGrupo = () => {
    if (window.confirm("¿Eliminar este grupo fusionado permanentemente?")) {
      onEliminarGrupo(grupo.id);
      onClose();
    }
  };

  const totalEmpleados = equiposEnGrupo.reduce(
    (total, eq) => total + (eq.empleadosIds?.length || 0),
    0,
  );

  const isValid = nombreGrupo.trim() !== "" && equiposEnGrupo.length >= 1;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="w-[min(700px,calc(100vw-2rem))]! max-w-[min(700px,calc(100vw-2rem))]! overflow-hidden rounded-md p-0">
        <DialogHeader className="border-b border-slate-200 bg-slate-50 px-6 py-4 text-left dark:border-slate-800 dark:bg-slate-900">
          <DialogTitle className="flex items-center gap-2 text-lg font-black uppercase text-[#004a99]">
            <Merge size={20} /> Editar grupo fusionado
          </DialogTitle>
          <DialogDescription>
            Modifica el nombre del grupo o agrega/remueve equipos.
          </DialogDescription>
        </DialogHeader>

        <div className="max-h-[70vh] space-y-5 overflow-y-auto p-6">
          {/* Nombre del grupo */}
          <div>
            <Label className="mb-2 block text-[10px] font-black uppercase tracking-widest text-slate-400">
              Nombre del grupo fusionado
            </Label>
            <Input
              value={nombreGrupo}
              onChange={(e) => setNombreGrupo(e.target.value)}
              placeholder="Ej: Equipo Unificado Ventas"
              className="rounded-md font-bold"
            />
          </div>

          {/* Equipos en el grupo */}
          <div>
            <Label className="mb-2 block text-[10px] font-black uppercase tracking-widest text-slate-400">
              Equipos en el grupo ({equiposEnGrupo.length})
            </Label>
            <div className="space-y-2 rounded-md border border-slate-200 p-3 dark:border-slate-800">
              {equiposEnGrupo.map((equipo) => (
                <div
                  key={equipo.equipoId}
                  className="flex items-center justify-between rounded-md bg-slate-50 p-3 dark:bg-slate-900/50"
                >
                  <div>
                    <p className="text-sm font-black uppercase text-[#004a99]">
                      {equipo.equipoNombre}
                    </p>
                    <p className="text-[10px] font-bold text-slate-500">
                      Supervisor: {equipo.supervisorNombre} ·{" "}
                      {(equipo.empleadosIds || []).length} miembros
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 text-red-500 hover:bg-red-50 hover:text-red-600"
                    onClick={() => handleQuitarDelGrupo(equipo.equipoId)}
                  >
                    <Trash2 size={14} />
                  </Button>
                </div>
              ))}
              {equiposEnGrupo.length === 0 && (
                <p className="py-4 text-center text-sm text-slate-500">
                  No hay equipos en este grupo
                </p>
              )}
            </div>
          </div>

          {/* Equipos disponibles */}
          {equiposDisponibles.length > 0 && (
            <div>
              <Label className="mb-2 block text-[10px] font-black uppercase tracking-widest text-slate-400">
                Agregar más equipos ({equiposDisponibles.length})
              </Label>
              <div className="max-h-48 space-y-2 overflow-y-auto rounded-md border border-slate-200 p-2 dark:border-slate-800">
                {equiposDisponibles.map((equipo) => (
                  <button
                    key={equipo.equipoId}
                    type="button"
                    onClick={() => handleAgregarAlGrupo(equipo.equipoId)}
                    className="flex w-full items-center justify-between rounded-md border border-slate-200 p-3 transition-all hover:border-[#004a99]/30 hover:bg-[#004a99]/5 dark:border-slate-800"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-md bg-slate-100 text-slate-400">
                        <UsersRound size={16} />
                      </div>
                      <div className="text-left">
                        <p className="text-sm font-black uppercase">
                          {equipo.supervisorNombre}
                        </p>
                        <p className="text-[10px] font-bold text-slate-500">
                          Equipo: {equipo.equipoNombre} ·{" "}
                          {(equipo.empleadosIds || []).length} integrantes
                        </p>
                      </div>
                    </div>
                    <PlusCircle size={16} className="text-[#004a99]" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Resumen */}
          <div className="rounded-md bg-[#004a99]/5 p-3">
            <p className="text-xs font-black uppercase text-[#004a99]">
              Resumen del grupo
            </p>
            <div className="mt-2 flex gap-4 text-sm">
              <span>
                <span className="font-bold">{equiposEnGrupo.length}</span>{" "}
                equipos
              </span>
              <span>
                <span className="font-bold">{totalEmpleados}</span> integrantes
              </span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-2 border-t border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900">
          <Button
            variant="destructive"
            className="mr-auto rounded-md font-bold"
            onClick={handleEliminarGrupo}
          >
            Eliminar Grupo
          </Button>
          <Button
            variant="outline"
            className="rounded-md font-bold"
            onClick={onClose}
          >
            Cancelar
          </Button>
          <Button
            className="rounded-md bg-[#004a99] font-black uppercase text-white hover:bg-[#0061bd]"
            onClick={handleSubmit}
            disabled={!isValid}
          >
            <PlusCircle size={16} className="mr-2" /> Guardar cambios
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
