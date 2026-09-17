"use client";

import { useState, useEffect } from "react";
import { X } from "lucide-react";
import type { Conversacion } from "../../types/chat.types";

interface GroupSettingsModalProps {
  abierto: boolean;
  conversacion: Conversacion | null;
  esAdminDeGrupo: boolean;
  usuariosDisponibles: any[];
  onEditarGrupo: (data: { nombre?: string; url_avatar?: string }) => void;
  onAgregarMiembros: (nuevosIds: number[]) => void;
  onExpulsarMiembro: (idMiembro: number) => void;
  onSalirGrupo: () => void;
  onCerrar: () => void;
}

export function GroupSettingsModal({
  abierto,
  conversacion,
  esAdminDeGrupo,
  usuariosDisponibles,
  onEditarGrupo,
  onAgregarMiembros,
  onExpulsarMiembro,
  onSalirGrupo,
  onCerrar,
}: GroupSettingsModalProps) {
  const [nombre, setNombre] = useState(conversacion?.nombre || "");
  const [seleccionados, setSeleccionados] = useState<number[]>([]);

  useEffect(() => {
    if (abierto && conversacion) {
      setNombre(conversacion.nombre || "");
      setSeleccionados([]);
    }
  }, [abierto, conversacion]);

  if (!abierto || !conversacion) return null;

  const handleGuardar = () => {
    onEditarGrupo({ nombre });
  };

  const handleAgregar = () => {
    if (seleccionados.length > 0) {
      onAgregarMiembros(seleccionados);
      setSeleccionados([]);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-sm bg-black/50"
      onClick={onCerrar}
    >
      <div
        className="bg-white dark:bg-[#233138] rounded-xl w-full max-w-md max-h-[80vh] flex flex-col shadow-2xl border border-slate-200 dark:border-[#2a3942]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-4 border-b border-slate-200 dark:border-[#2a3942]">
          <h3 className="text-lg font-semibold text-slate-800 dark:text-[#e9edef]">
            Configuración del Grupo
          </h3>
          <button
            onClick={onCerrar}
            className="p-1 hover:bg-slate-200 dark:hover:bg-[#2a3942] rounded-full"
          >
            <X className="w-5 h-5 text-slate-500 dark:text-[#8696a0]" />
          </button>
        </div>

        <div className="p-4 space-y-4 overflow-y-auto flex-1 custom-scrollbar">
          <div>
            <label className="text-xs text-slate-500 dark:text-[#8696a0] uppercase font-semibold mb-1 block">
              Nombre del grupo
            </label>
            <input
              value={nombre ?? ""}
              onChange={(e) => setNombre(e.target.value)}
              disabled={!esAdminDeGrupo}
              className="w-full bg-slate-100 dark:bg-[#2a3942] text-slate-800 dark:text-[#e9edef] rounded-lg px-3 py-2 text-sm outline-none placeholder:text-slate-500 dark:placeholder:text-[#8696a0] disabled:opacity-50"
            />
          </div>

          <div>
            <label className="text-xs text-slate-500 dark:text-[#8696a0] uppercase font-semibold mb-2 block">
              Miembros ({conversacion.participantes?.length || 0})
            </label>
            <div className="space-y-2 max-h-40 overflow-y-auto custom-scrollbar">
              {conversacion.participantes?.map((id: number) => {
                const u = usuariosDisponibles.find((x: any) => x.id === id) || {
                  nombres: "Usuario",
                  apellidos: "Desconocido",
                };
                return (
                  <div
                    key={id}
                    className="flex items-center justify-between bg-slate-100 dark:bg-[#2a3942] p-2 rounded-lg"
                  >
                    <span className="text-sm text-slate-800 dark:text-[#e9edef]">
                      {u.nombres} {u.apellidos}
                    </span>
                    {esAdminDeGrupo && (
                      <button
                        onClick={() => onExpulsarMiembro(id)}
                        className="text-red-400 hover:text-red-300 text-xs font-medium"
                      >
                        Expulsar
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {esAdminDeGrupo && (
            <div>
              <label className="text-xs text-slate-500 dark:text-[#8696a0] uppercase font-semibold mb-2 block">
                Agregar miembros
              </label>
              <select
                className="w-full bg-slate-100 dark:bg-[#2a3942] text-slate-800 dark:text-[#e9edef] rounded-lg px-3 py-2 text-sm outline-none mb-2"
                onChange={(e) => {
                  const val = Number(e.target.value);
                  if (
                    val &&
                    !seleccionados.includes(val) &&
                    !conversacion.participantes.includes(val)
                  ) {
                    setSeleccionados([...seleccionados, val]);
                  }
                  e.target.value = "";
                }}
              >
                <option value="">Seleccionar usuario...</option>
                {usuariosDisponibles
                  .filter(
                    (u: any) => !conversacion.participantes.includes(u.id),
                  )
                  .map((u: any) => (
                    <option key={u.id} value={u.id}>
                      {u.nombres} {u.apellidos}
                    </option>
                  ))}
              </select>

              {seleccionados.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {seleccionados.map((id) => {
                    const u = usuariosDisponibles.find((x: any) => x.id === id);
                    return (
                      <span
                        key={id}
                        className="bg-[#06cf9c]/20 text-[#06cf9c] text-xs px-2 py-1 rounded-full flex items-center gap-1"
                      >
                        {u?.nombres}
                        <X
                          className="w-3 h-3 cursor-pointer hover:text-white"
                          onClick={() =>
                            setSeleccionados(
                              seleccionados.filter((x) => x !== id),
                            )
                          }
                        />
                      </span>
                    );
                  })}
                  <button
                    onClick={handleAgregar}
                    className="bg-[#06cf9c] text-[#111b21] text-xs px-3 py-1 rounded-full font-semibold hover:bg-[#05b389]"
                  >
                    Agregar
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="p-4 border-t border-[#2a3942] flex flex-col gap-2">
          {esAdminDeGrupo && (
            <button
              onClick={handleGuardar}
              className="w-full py-2.5 bg-[#06cf9c] hover:bg-[#05b389] text-[#111b21] rounded-lg text-sm font-semibold transition-colors"
            >
              Guardar Cambios
            </button>
          )}
          <button
            onClick={onSalirGrupo}
            className="w-full py-2.5 bg-red-600/20 hover:bg-red-600/30 text-red-400 rounded-lg text-sm font-semibold transition-colors"
          >
            Salir del grupo
          </button>
        </div>
      </div>
    </div>
  );
}
