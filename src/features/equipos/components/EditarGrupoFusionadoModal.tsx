// src/features/equipos/components/EditarGrupoFusionadoModal.tsx
"use client";

import * as React from "react";
import {
  Merge,
  UsersRound,
  PlusCircle,
  Trash2,
} from "lucide-react";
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
import type { GrupoFusionado, Equipo } from "@/types/equipo.types";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  grupo: GrupoFusionado | null;
  equipos: Equipo[];
  supervisores: any[];
  onGuardar: (
    grupoId: string,
    data: {
      nombre?: string;
      agregarEquipos?: { equipoId: string; supervisorId: string }[];
      quitarEquipos?: string[];
    },
  ) => void;
  onEliminarEquipo: (grupoId: string, equipoId: string) => void;
  onEliminarGrupo: (grupoId: string) => void;
}

export function EditarGrupoFusionadoModal({
  isOpen,
  onClose,
  grupo,
  equipos,
  onGuardar,
  onEliminarEquipo,
  onEliminarGrupo,
}: Props) {
  const [nombreGrupo, setNombreGrupo] = React.useState("");
  const [equiposEnGrupoIds, setEquiposEnGrupoIds] = React.useState<Set<string>>(
    new Set(),
  );
  const [equiposOriginalesIds, setEquiposOriginalesIds] = React.useState<
    Set<string>
  >(new Set());

  React.useEffect(() => {
    if (!grupo || !isOpen) return;

    setNombreGrupo(grupo.nombre || "");

    const ids = new Set(
      (grupo.equiposOriginales || []).map((eq) => eq.equipoId),
    );
    setEquiposEnGrupoIds(ids);
    setEquiposOriginalesIds(new Set(ids));
  }, [grupo, isOpen]);

  if (!grupo) return null;

  // Equipos actualmente en el grupo (según estado local)
  const equiposEnGrupo = (equipos || []).filter((eq) =>
    equiposEnGrupoIds.has(eq.id),
  );

  // Equipos disponibles (no en el grupo)
  const equiposDisponibles = (equipos || []).filter(
    (eq) => !equiposEnGrupoIds.has(eq.id) && eq.estado !== "Reestructuración",
  );

  const handleQuitarDelGrupo = (equipoId: string) => {
    setEquiposEnGrupoIds((prev) => {
      const next = new Set(prev);
      next.delete(equipoId);
      return next;
    });
  };

  const handleAgregarAlGrupo = (equipoId: string) => {
    setEquiposEnGrupoIds((prev) => {
      const next = new Set(prev);
      next.add(equipoId);
      return next;
    });
  };

  const handleSubmit = () => {
    if (!nombreGrupo.trim() || equiposEnGrupoIds.size < 1) return;

    // Calcular qué equipos se agregan y cuáles se quitan
    const agregarEquipos = [...equiposEnGrupoIds]
      .filter((id) => !equiposOriginalesIds.has(id))
      .map((id) => {
        const eq = equipos.find((e) => e.id === id);
        return {
          equipoId: id,
          supervisorId: eq?.supervisor?.id || "",
        };
      });

    const quitarEquipos = [...equiposOriginalesIds].filter(
      (id) => !equiposEnGrupoIds.has(id),
    );

    const data: any = {};
    if (nombreGrupo !== grupo.nombre) data.nombre = nombreGrupo;
    if (agregarEquipos.length > 0) data.agregarEquipos = agregarEquipos;
    if (quitarEquipos.length > 0) data.quitarEquipos = quitarEquipos;

    onGuardar(grupo.id, data);
    onClose();
  };

  const handleEliminarGrupoConfirm = () => {
    if (
      window.confirm(
        "¿Eliminar este grupo fusionado permanentemente? Los equipos volverán a estar activos.",
      )
    ) {
      onEliminarGrupo(grupo.id);
      onClose();
    }
  };

  const totalMiembros = equiposEnGrupo.reduce(
    (total, eq) => total + (eq.miembros?.length || 0),
    0,
  );

  const isValid = nombreGrupo.trim() !== "" && equiposEnGrupoIds.size >= 1;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="w-[min(700px,calc(100vw-2rem))]! max-w-[min(700px,calc(100vw-2rem))]! overflow-hidden rounded-xl p-0">
        <DialogHeader className="border-b border-slate-200 bg-slate-50 px-6 py-4 text-left dark:border-slate-800 dark:bg-slate-900">
          <DialogTitle className="flex items-center gap-2 text-lg font-black uppercase text-[#004a99]">
            <Merge size={20} /> Editar Grupo Fusionado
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
              className="rounded-lg font-bold"
            />
          </div>

          {/* Equipos en el grupo */}
          <div>
            <Label className="mb-2 block text-[10px] font-black uppercase tracking-widest text-slate-400">
              Equipos en el grupo ({equiposEnGrupo.length})
            </Label>
            <div className="space-y-2 rounded-lg border border-slate-200 p-3 dark:border-slate-800">
              {equiposEnGrupo.map((equipo) => (
                <div
                  key={equipo.id}
                  className="flex items-center justify-between rounded-lg border border-[#004a99]/10 bg-[#004a99]/5 p-3"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#004a99] text-white">
                      <UsersRound size={16} />
                    </div>
                    <div>
                      <p className="text-sm font-black text-slate-900 dark:text-white">
                        {equipo.supervisor?.nombre || "Sin Asignar"}
                      </p>
                      <p className="mt-0.5 flex items-center gap-1.5 text-[10px] font-bold text-slate-500">
                        <span className="inline-flex items-center rounded-full bg-[#004a99]/10 px-2 py-0.5 text-[9px] font-black uppercase text-[#004a99]">
                          {equipo.nombre}
                        </span>
                        <span>·</span>
                        <span>{equipo.miembros?.length || 0} integrantes</span>
                      </p>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0 text-red-500 hover:bg-red-50 hover:text-red-600 rounded-lg"
                    onClick={() => handleQuitarDelGrupo(equipo.id)}
                    title="Quitar del grupo"
                  >
                    <Trash2 size={14} />
                  </Button>
                </div>
              ))}
              {equiposEnGrupo.length === 0 && (
                <p className="py-4 text-center text-xs font-bold text-slate-500">
                  No hay equipos en este grupo
                </p>
              )}
            </div>
          </div>

          {/* Equipos disponibles para agregar */}
          {equiposDisponibles.length > 0 && (
            <div>
              <Label className="mb-2 block text-[10px] font-black uppercase tracking-widest text-slate-400">
                Agregar más equipos ({equiposDisponibles.length})
              </Label>
              <div className="max-h-48 space-y-2 overflow-y-auto rounded-lg border border-slate-200 p-2 dark:border-slate-800">
                {equiposDisponibles.map((equipo) => (
                  <button
                    key={equipo.id}
                    type="button"
                    onClick={() => handleAgregarAlGrupo(equipo.id)}
                    className="flex w-full items-center justify-between rounded-lg border border-slate-200 p-3 transition-all hover:border-[#004a99]/30 hover:bg-[#004a99]/5 dark:border-slate-800"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-400">
                        <UsersRound size={16} />
                      </div>
                      <div className="text-left">
                        <p className="text-sm font-black text-slate-900 dark:text-white">
                          {equipo.supervisor?.nombre || "Sin Asignar"}
                        </p>
                        <p className="mt-0.5 flex items-center gap-1.5 text-[10px] font-bold text-slate-500">
                          <span className="inline-flex items-center rounded-full bg-emerald-100 px-2 py-0.5 text-[9px] font-black uppercase text-emerald-700">
                            {equipo.nombre}
                          </span>
                          <span>·</span>
                          <span>
                            {equipo.miembros?.length || 0} integrantes
                          </span>
                        </p>
                      </div>
                    </div>
                    <PlusCircle size={16} className="shrink-0 text-[#004a99]" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Resumen */}
          <div className="rounded-lg border border-[#004a99]/10 bg-[#004a99]/5 p-4">
            <p className="text-[10px] font-black uppercase tracking-widest text-[#004a99]">
              Resumen del grupo
            </p>
            <div className="mt-2 flex items-center gap-4">
              <div>
                <p className="text-2xl font-black text-[#004a99]">
                  {equiposEnGrupo.length}
                </p>
                <p className="text-[9px] font-bold uppercase text-slate-400">
                  Equipos
                </p>
              </div>
              <div className="h-8 w-px bg-[#004a99]/20" />
              <div>
                <p className="text-2xl font-black text-[#004a99]">
                  {totalMiembros}
                </p>
                <p className="text-[9px] font-bold uppercase text-slate-400">
                  Integrantes
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-2 border-t border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900">
          <Button
            variant="destructive"
            className="mr-auto rounded-lg font-bold text-xs"
            onClick={handleEliminarGrupoConfirm}
          >
            <Trash2 size={14} className="mr-2" /> Deshacer Fusión
          </Button>
          <Button
            variant="outline"
            className="rounded-lg font-bold text-xs"
            onClick={onClose}
          >
            Cancelar
          </Button>
          <Button
            className="rounded-lg bg-[#004a99] font-black uppercase text-white hover:bg-[#003a7a] text-xs"
            onClick={handleSubmit}
            disabled={!isValid}
          >
            <PlusCircle size={15} className="mr-2" /> Guardar Cambios
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
