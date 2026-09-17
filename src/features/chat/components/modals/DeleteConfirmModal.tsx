"use client";

import { AlertTriangle } from "lucide-react";

interface DeleteConfirmModalProps {
  abierto: boolean;
  esAdmin: boolean;
  nombreConversacion?: string;
  onConfirmar: (paraTodos: boolean) => void;
  onCancelar: () => void;
}

export function DeleteConfirmModal({
  abierto,
  esAdmin,
  nombreConversacion = "esta conversación",
  onConfirmar,
  onCancelar,
}: DeleteConfirmModalProps) {
  if (!abierto) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-sm bg-black/50"
      onClick={onCancelar}
    >
      <div
        className="bg-white dark:bg-[#233138] rounded-xl p-6 max-w-sm w-full mx-4 shadow-2xl border border-slate-200 dark:border-[#2a3942]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 mb-4">
          <AlertTriangle className="w-6 h-6 text-red-400" />
          <h3 className="text-lg font-semibold text-slate-800 dark:text-[#e9edef]">
            Eliminar conversación
          </h3>
        </div>
        <p className="text-slate-600 dark:text-[#8696a0] text-sm mb-6">
          ¿Estás seguro de que deseas eliminar{" "}
          <strong>{nombreConversacion}</strong>? Se ocultará de la lista de
          chats, pero los mensajes se conservan: si vuelves a escribir ahí,
          aparecerán de nuevo.
        </p>
        <div className="flex flex-col gap-2">
          <button
            onClick={() => onConfirmar(false)}
            className="w-full py-2.5 px-4 bg-slate-100 dark:bg-[#2a3942] hover:bg-slate-200 dark:hover:bg-[#3b4a54] text-slate-800 dark:text-[#e9edef] rounded-lg text-sm font-medium transition-colors"
          >
            Borrar para mí
          </button>
          {esAdmin && (
            <button
              onClick={() => onConfirmar(true)}
              className="w-full py-2.5 px-4 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-medium transition-colors"
            >
              Borrar para todos
            </button>
          )}
          <button
            onClick={onCancelar}
            className="w-full py-2.5 px-4 text-slate-500 dark:text-[#8696a0] hover:text-slate-800 dark:hover:text-[#e9edef] text-sm transition-colors"
          >
            Cancelar
          </button>
        </div>
      </div>
    </div>
  );
}
