"use client";

import React from "react";
import { Smile, Plus, Clock, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Chiste } from "@/types/noticia.types";
import { ChisteCard } from "./ChisteCard";
import { ChistePendienteBanner } from "./ChistePendienteBanner";

interface Props {
  jokes: Chiste[];
  miChistePendiente?: Chiste | null;
  solicitudesCount?: number;
  userRole: string;
  onOpenSubirModal: () => void;
  onOpenSolicitudesModal?: () => void;
  onOpenGestionModal?: () => void;
  onCancelMyJoke: (id: number | string) => void;
  onLike: (id: number | string) => void;
  onDislike: (id: number | string) => void;
  onOpenComments: (chiste: Chiste) => void;
}

export function SeccionChistes({
  jokes,
  miChistePendiente,
  solicitudesCount = 0,
  userRole,
  onOpenSubirModal,
  onOpenSolicitudesModal,
  onOpenGestionModal,
  onCancelMyJoke,
  onLike,
  onDislike,
  onOpenComments,
}: Props) {
  const isAdmin = userRole === "admin";

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
      {/* Header & Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <h3 className="text-base sm:text-lg font-bold flex items-center gap-2.5 text-slate-900 dark:text-white">
          <Smile className="w-6 h-6 text-amber-500" />
          <span>Comunidad de Humor</span>
        </h3>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Botón Solicitudes para Admin */}
          {isAdmin && (
            <Button
              onClick={onOpenSolicitudesModal}
              variant="outline"
              className="border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-amber-50/50 dark:hover:bg-amber-950/20 text-slate-700 dark:text-slate-200 font-semibold text-xs h-10 rounded-xl px-4 relative flex items-center gap-2 transition-colors"
            >
              <Clock className="w-4 h-4 text-amber-600" />
              <span>Solicitudes</span>
              {solicitudesCount > 0 && (
                <span className="w-5 h-5 bg-rose-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center shadow-sm animate-pulse">
                  {solicitudesCount}
                </span>
              )}
            </Button>
          )}

          {/* Botón Gestionar para Admin */}
          {isAdmin && (
            <Button
              onClick={onOpenGestionModal}
              variant="outline"
              className="border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold text-xs h-10 rounded-xl px-4 flex items-center gap-2 transition-colors"
            >
              <Settings className="w-4 h-4 text-slate-500" />
              <span>Gestionar</span>
            </Button>
          )}

          {/* Botón Subir Chiste */}
          <Button
            onClick={onOpenSubirModal}
            className="bg-[#004a99] hover:bg-[#003875] text-white font-semibold text-xs h-10 rounded-xl px-5 flex items-center gap-2 shadow-sm transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Subir chiste</span>
          </Button>
        </div>
      </div>

      {/* Banner de Chiste Pendiente del Empleado (si existe) */}
      {miChistePendiente && (
        <ChistePendienteBanner
          chiste={miChistePendiente}
          onCancel={onCancelMyJoke}
        />
      )}

      {/* Grid de Tarjetas de Chistes Aprobados */}
      {jokes.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {jokes.map((chiste) => (
            <ChisteCard
              key={chiste.id}
              chiste={chiste}
              onLike={onLike}
              onDislike={onDislike}
              onOpenComments={onOpenComments}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-12 border border-slate-200 dark:border-slate-800 border-dashed rounded-2xl bg-slate-50/50 dark:bg-slate-800/30 flex flex-col items-center justify-center gap-2">
          <Smile className="w-10 h-10 text-slate-300 dark:text-slate-600" />
          <p className="text-xs font-medium text-slate-400 dark:text-slate-500">
            Aún no hay chistes publicados. ¡Sé el primero en compartir uno!
          </p>
        </div>
      )}
    </div>
  );
}