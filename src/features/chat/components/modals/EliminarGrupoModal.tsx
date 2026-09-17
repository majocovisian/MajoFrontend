"use client";

import { useState, useEffect } from "react";
import { AlertTriangle, X } from "lucide-react";

interface EliminarGrupoModalProps {
  abierto: boolean;
  nombreGrupo: string;
  onConfirmar: () => Promise<void> | void;
  onCancelar: () => void;
}

// A diferencia de DeleteConfirmModal (que oculta la conversación), esto
// borra el grupo de la base de datos - irreversible, así que el texto y el
// flujo son deliberadamente más pesados que un "eliminar para mí/todos".
export function EliminarGrupoModal({
  abierto,
  nombreGrupo,
  onConfirmar,
  onCancelar,
}: EliminarGrupoModalProps) {
  const [eliminando, setEliminando] = useState(false);

  useEffect(() => {
    if (!abierto) setEliminando(false);
  }, [abierto]);

  if (!abierto) return null;

  const handleConfirmar = async () => {
    if (eliminando) return;
    setEliminando(true);
    try {
      await onConfirmar();
    } catch {
      setEliminando(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-sm bg-black/60 p-4 text-base font-sans"
      onClick={onCancelar}
    >
      <div
        className="bg-white dark:bg-[#0f172a] rounded-xl w-full max-w-sm shadow-2xl border border-gray-200 dark:border-[#1e293b] animate-in fade-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-5 border-b border-gray-200 dark:border-[#1e293b]">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-red-50 dark:bg-red-900/20 rounded-lg">
              <AlertTriangle className="w-5 h-5 text-red-600 dark:text-red-400" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">
              Eliminar grupo
            </h3>
          </div>
          <button
            onClick={onCancelar}
            className="p-2 hover:bg-gray-100 dark:hover:bg-[#1e293b] rounded-full transition-colors text-gray-500 dark:text-gray-400"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-2">
          <p className="text-sm text-gray-700 dark:text-gray-200">
            Vas a eliminar <span className="font-bold">{nombreGrupo}</span>{" "}
            para siempre.
          </p>
          <p className="text-sm text-red-600 dark:text-red-400 font-semibold">
            Esta acción borra el grupo, todos sus mensajes y archivos de la
            base de datos. No se puede deshacer.
          </p>
        </div>

        <div className="p-4 border-t border-gray-200 dark:border-[#1e293b] bg-gray-50 dark:bg-[#0f172a]/50 rounded-b-xl flex gap-3">
          <button
            onClick={onCancelar}
            disabled={eliminando}
            className="flex-1 py-2.5 bg-gray-100 dark:bg-[#1e293b] hover:bg-gray-200 dark:hover:bg-[#334155] text-gray-700 dark:text-gray-200 rounded-lg text-sm font-semibold transition-colors disabled:opacity-60"
          >
            Cancelar
          </button>
          <button
            onClick={handleConfirmar}
            disabled={eliminando}
            className="flex-1 py-2.5 bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white rounded-lg text-sm font-bold transition-colors"
          >
            {eliminando ? "Eliminando..." : "Eliminar definitivamente"}
          </button>
        </div>
      </div>
    </div>
  );
}
