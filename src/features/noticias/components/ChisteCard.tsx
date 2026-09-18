"use client";

import React from "react";
import { ThumbsUp, ThumbsDown, MessageSquare } from "lucide-react";
import type { Chiste } from "@/types/noticia.types";
import { getAvatarUrl, getInitials } from "@/lib/media";

interface Props {
  chiste: Chiste;
  onLike?: (id: number | string) => void;
  onDislike?: (id: number | string) => void;
  onOpenComments?: (chiste: Chiste) => void;
}

export function ChisteCard({ chiste, onLike, onDislike, onOpenComments }: Props) {
  const avatarUrl = getAvatarUrl(chiste.photo);
  const initials = chiste.initials || getInitials(chiste.author || "Usuario");

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm flex flex-col justify-between h-full gap-3.5 transition-all hover:shadow-md">
      {/* Header: Avatar + Nombre */}
      <div className="flex items-center gap-3 border border-slate-100 dark:border-slate-800 rounded-xl p-2.5 bg-slate-50/80 dark:bg-slate-800/40">
        <div className="w-9 h-9 rounded-full border border-slate-200 dark:border-slate-700 overflow-hidden bg-amber-100 dark:bg-amber-950/40 flex items-center justify-center shrink-0">
          {avatarUrl ? (
            <img src={avatarUrl} alt={chiste.author} className="w-full h-full object-cover" />
          ) : (
            <span className="text-xs font-bold text-amber-700 dark:text-amber-400">{initials}</span>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
            {chiste.author || "Usuario"}
          </p>
        </div>
      </div>

      {/* Contenedor con el chiste */}
      <div className="border border-slate-100 dark:border-slate-800/80 rounded-xl p-4 bg-slate-50/40 dark:bg-slate-800/20 min-h-[85px] flex items-center justify-center text-center">
        <p className="text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
          "{chiste.text}"
        </p>
      </div>

      {/* Footer: Like, Dislike, Comentarios */}
      <div className="flex items-center gap-2 pt-1">
        <button
          onClick={() => onLike?.(chiste.id)}
          className={`border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-1.5 flex items-center gap-1.5 text-xs font-medium transition-all ${
            chiste.miReaccion === "like"
              ? "bg-emerald-600 text-white border-emerald-600 shadow-sm"
              : "bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300"
          }`}
          title="Me gusta"
        >
          <ThumbsUp className="w-4 h-4" />
          <span>{chiste.likes || 0}</span>
        </button>

        <button
          onClick={() => onDislike?.(chiste.id)}
          className={`border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-1.5 flex items-center gap-1.5 text-xs font-medium transition-all ${
            chiste.miReaccion === "dislike"
              ? "bg-rose-600 text-white border-rose-600 shadow-sm"
              : "bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300"
          }`}
          title="No me gusta"
        >
          <ThumbsDown className="w-4 h-4" />
          <span>{chiste.dislikes || 0}</span>
        </button>

        <button
          onClick={() => onOpenComments?.(chiste)}
          className="border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-1.5 flex items-center gap-1.5 text-xs font-medium bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-colors ml-auto"
        >
          <MessageSquare className="w-4 h-4 text-slate-500" />
          <span>Comentarios {chiste.cantComentarios ? `(${chiste.cantComentarios})` : chiste.totalComentarios ? `(${chiste.totalComentarios})` : ""}</span>
        </button>
      </div>
    </div>
  );
}
