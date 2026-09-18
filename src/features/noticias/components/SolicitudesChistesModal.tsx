"use client";

import React from "react";
import { X, Check, XCircle, Clock } from "lucide-react";
import type { Chiste } from "@/types/noticia.types";
import { getAvatarUrl, getInitials } from "@/lib/media";
import { Button } from "@/components/ui/button";

interface Props {
  open: boolean;
  onClose: () => void;
  chistes: Chiste[];
  onApprove: (id: number | string) => void;
  onReject: (id: number | string) => void;
}

export function SolicitudesChistesModal({ open, onClose, chistes, onApprove, onReject }: Props) {
  if (!open) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4 animate-in fade-in duration-200"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-3xl overflow-hidden shadow-2xl flex flex-col max-h-[85vh]"
      >
        {/* Header Superior */}
        <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800 bg-slate-900 dark:bg-slate-950 text-white flex items-center justify-between gap-4">
          <div>
            <h2 className="text-sm sm:text-base font-bold uppercase tracking-wide flex items-center gap-2">
              <Clock className="w-4 h-4 text-amber-400" />
              <span>Solicitudes de Chistes</span>
            </h2>
            <p className="text-xs text-slate-300 mt-0.5">
              Chistes pendientes de aprobación ({chistes.length})
            </p>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Lista de Chistes Pendientes */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          {chistes.length > 0 ? (
            chistes.map((chiste) => {
              const avatarUrl = getAvatarUrl(chiste.photo);
              return (
                <div
                  key={chiste.id}
                  className="border border-slate-200 dark:border-slate-800 rounded-xl p-4 bg-white dark:bg-slate-800/40 shadow-sm flex flex-col gap-3"
                >
                  {/* Fila Superior: Avatar + Nombre (Izquierda) | Aceptar + Rechazar (Derecha) */}
                  <div className="flex items-center justify-between gap-3 flex-wrap">
                    <div className="flex items-center gap-2.5 border border-slate-100 dark:border-slate-700/60 rounded-xl px-3 py-1.5 bg-slate-50 dark:bg-slate-800/80 min-w-[180px]">
                      <div className="w-8 h-8 rounded-full border border-slate-200 dark:border-slate-700 bg-amber-100 dark:bg-amber-950/50 flex items-center justify-center overflow-hidden shrink-0">
                        {avatarUrl ? (
                          <img src={avatarUrl} alt={chiste.author} className="w-full h-full object-cover" />
                        ) : (
                          <span className="text-xs font-bold text-amber-800 dark:text-amber-400">{getInitials(chiste.author)}</span>
                        )}
                      </div>
                      <span className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                        {chiste.author || "Empleado"}
                      </span>
                    </div>

                    {/* Botones Aceptar / Rechazar */}
                    <div className="flex items-center gap-2">
                      <Button
                        onClick={() => onApprove(chiste.id)}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs h-9 px-4 rounded-xl flex items-center gap-1.5 shadow-sm transition-all"
                      >
                        <Check className="w-4 h-4" />
                        <span>Aceptar</span>
                      </Button>

                      <Button
                        onClick={() => onReject(chiste.id)}
                        variant="outline"
                        className="border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-rose-600 dark:text-rose-400 font-semibold text-xs h-9 px-4 rounded-xl flex items-center gap-1.5 transition-colors"
                      >
                        <XCircle className="w-4 h-4" />
                        <span>Rechazar</span>
                      </Button>
                    </div>
                  </div>

                  {/* Contenedor con el chiste */}
                  <div className="border border-slate-100 dark:border-slate-800 rounded-xl p-3.5 bg-slate-50/60 dark:bg-slate-800/20 text-xs sm:text-sm font-normal text-slate-700 dark:text-slate-300 leading-relaxed">
                    "{chiste.text}"
                  </div>
                </div>
              );
            })
          ) : (
            <div className="text-center py-12 text-slate-400 flex flex-col items-center gap-2">
              <Clock className="w-10 h-10 text-slate-300 dark:text-slate-600" />
              <p className="text-xs font-medium uppercase">No hay chistes pendientes de aprobación</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}