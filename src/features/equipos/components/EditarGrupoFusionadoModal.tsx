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

  const equiposEnGrupo = (equipos || []).filter((eq) =>
    equiposEnGrupoIds.has(eq.id),
  );

  const equiposDisponibles = (equipos || []).filter(
    (eq) => !equiposEnGrupoIds.has(eq.id) && eq.estado === "Activo",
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
      <DialogContent className="w-[min(700px,calc(100vw-2rem))]! max-w-[min(700px,calc(100vw-2rem))]! overflow-hidden rounded-2xl border border-slate-200 bg-white p-0 shadow-2xl dark:border-slate-700 dark:bg-slate-900">
        <DialogHeader className="border-b border-slate-100 bg-slate-50 px-6 py-4 text-left dark:border-slate-700 dark:bg-slate-900">
          <DialogTitle className="flex items-center gap-2 text-lg font-black uppercase text-[#004a99] dark:text-[#5C9DFF]">
            <Merge size={20} /> Editar Grupo Fusionado
          </DialogTitle>
          <DialogDescription className="text-sm text-slate-500 dark:text-slate-400">
            Modifica el nombre del grupo o agrega/remueve equipos.
          </DialogDescription>
        </DialogHeader>

        <div className="max-h-[70vh] space-y-5 overflow-y-auto p-6">
          <div>
            <Label className="mb-2 block text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-300">
              Nombre del grupo fusionado
            </Label>
            <Input
              value={nombreGrupo}
              onChange={(e) => setNombreGrupo(e.target.value)}
              placeholder="Ej: Equipo Unificado Ventas"
              className="rounded-xl text-sm font-bold dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
          </div>

          <div>
            <Label className="mb-2 block text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-300">
              Equipos en el grupo ({equiposEnGrupo.length})
            </Label>
            <div className="space-y-2 rounded-xl border border-slate-200 p-3 dark:border-slate-800 dark:bg-slate-900">
              {equiposEnGrupo.map((equipo) => (
                <div
                  key={equipo.id}
                  className="flex items-center justify-between rounded-xl border border-[#004a99]/10 bg-[#004a99]/5 p-3 dark:border-[#5C9DFF]/20 dark:bg-[#5C9DFF]/10"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#004a99] text-white">
                      <UsersRound size={16} />
                    </div>
                    <div>
                      <p className="text-sm font-black text-slate-900 dark:text-white">
                        {equipo.supervisor?.nombre || "Sin Asignar"}
                      </p>
                      <p className="mt-0.5 flex items-center gap-1.5 text-xs font-bold text-slate-500 dark:text-slate-400">
                        <span className="inline-flex items-center rounded-full bg-[#004a99]/10 px-2 py-0.5 text-xs font-black uppercase text-[#004a99] dark:bg-[#5C9DFF]/20 dark:text-[#5C9DFF]">
                          {equipo.nombre}
                        </span>
                        <span>·</span>
                        <span>{equipo.miembros?.length || 0} integrantes</span>
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleQuitarDelGrupo(equipo.id)}
                    title="Quitar del grupo"
                    className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors hover:border-red-500 hover:bg-red-500 hover:text-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-red-500 dark:hover:bg-red-500 dark:hover:text-white"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
              {equiposEnGrupo.length === 0 && (
                <p className="py-4 text-center text-sm font-bold text-slate-500 dark:text-slate-400">
                  No hay equipos en este grupo
                </p>
              )}
            </div>
          </div>

          {equiposDisponibles.length > 0 && (
            <div>
              <Label className="mb-2 block text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-300">
                Agregar más equipos ({equiposDisponibles.length})
              </Label>
              <div className="max-h-48 space-y-2 overflow-y-auto rounded-xl border border-slate-200 p-2 dark:border-slate-800 dark:bg-slate-900">
                {equiposDisponibles.map((equipo) => (
                  <button
                    key={equipo.id}
                    type="button"
                    onClick={() => handleAgregarAlGrupo(equipo.id)}
                    className="flex w-full items-center justify-between rounded-xl border border-slate-200 p-3 transition-all hover:border-[#004a99]/30 hover:bg-[#004a99]/5 dark:border-slate-800 dark:hover:border-[#5C9DFF]/30 dark:hover:bg-[#5C9DFF]/10"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500">
                        <UsersRound size={16} />
                      </div>
                      <div className="text-left">
                        <p className="text-sm font-black text-slate-900 dark:text-white">
                          {equipo.supervisor?.nombre || "Sin Asignar"}
                        </p>
                        <p className="mt-0.5 flex items-center gap-1.5 text-xs font-bold text-slate-500 dark:text-slate-400">
                          <span className="inline-flex items-center rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-black uppercase text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400">
                            {equipo.nombre}
                          </span>
                          <span>·</span>
                          <span>
                            {equipo.miembros?.length || 0} integrantes
                          </span>
                        </p>
                      </div>
                    </div>
                    <PlusCircle
                      size={16}
                      className="shrink-0 text-[#004a99] dark:text-[#5C9DFF]"
                    />
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="rounded-2xl border border-[#004a99]/10 bg-[#004a99]/5 p-4 dark:border-[#5C9DFF]/20 dark:bg-[#5C9DFF]/10">
            <p className="text-[10px] font-black uppercase tracking-widest text-[#004a99] dark:text-[#5C9DFF]">
              Resumen del grupo
            </p>
            <div className="mt-2 flex items-center gap-4">
              <div>
                <p className="text-2xl font-black text-[#004a99] dark:text-[#5C9DFF]">
                  {equiposEnGrupo.length}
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
          </div>
        </div>

        <div className="flex justify-end gap-2 border-t border-slate-100 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-900/50">
          <Button
            variant="destructive"
            className="mr-auto h-11 rounded-xl px-5 text-sm font-bold"
            onClick={handleEliminarGrupoConfirm}
          >
            <Trash2 size={14} className="mr-2" /> Deshacer Fusión
          </Button>
          <Button
            variant="outline"
            className="h-11 rounded-xl px-5 text-sm font-bold dark:border-slate-700 dark:text-white dark:hover:bg-slate-800"
            onClick={onClose}
          >
            Cancelar
          </Button>
          <Button
            className="h-11 rounded-xl bg-[#004a99] px-6 text-sm font-black uppercase text-white hover:bg-[#0061bd]"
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
