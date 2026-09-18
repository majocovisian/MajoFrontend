"use client";

import React, { useState, useEffect } from "react";
import { X, Send, MessageSquare, ThumbsUp, ThumbsDown } from "lucide-react";
import type { Chiste, ChisteComentario } from "@/types/noticia.types";
import { noticiasService } from "../services/noticiasService";
import { getAvatarUrl, getInitials } from "@/lib/media";
import { Button } from "@/components/ui/button";

interface Props {
  open: boolean;
  onClose: () => void;
  chiste: Chiste | null;
}

export function ComentariosChisteModal({ open, onClose, chiste }: Props) {
  const [comentarios, setComentarios] = useState<ChisteComentario[]>([]);
  const [nuevoComentario, setNuevoComentario] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (open && chiste) {
      loadComentarios();
    }
  }, [open, chiste?.id]);

  const loadComentarios = async () => {
    if (!chiste) return;
    setIsLoading(true);
    try {
      const data = await noticiasService.getComentariosChiste(chiste.id);
      setComentarios(data);
    } catch (error) {
      console.error("Error al cargar comentarios:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleEnviar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chiste || !nuevoComentario.trim() || isSubmitting) return;

    setIsSubmitting(true);
    try {
      const creado = await noticiasService.agregarComentarioChiste(chiste.id, nuevoComentario);
      setComentarios((prev) => [...prev, creado]);
      setNuevoComentario("");
    } catch (error) {
      console.error("Error al publicar comentario:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!open || !chiste) return null;

  const avatarUrl = getAvatarUrl(chiste.photo);

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4 animate-in fade-in duration-200"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl flex flex-col max-h-[85vh]"
      >
        {/* Cabecera de la Modal */}
        <div className="flex items-center justify-between p-4 border-b border-slate-200 dark:border-slate-800 bg-slate-900 dark:bg-slate-950 text-white">
          <div className="flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-amber-400" />
            <h2 className="text-sm sm:text-base font-bold uppercase tracking-wide">
              Comentarios del Chiste
            </h2>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Detalle del Chiste Original */}
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-amber-50/60 dark:bg-amber-950/20">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-7 h-7 rounded-full border border-slate-200 dark:border-slate-700 bg-amber-200 dark:bg-amber-900/60 flex items-center justify-center overflow-hidden shrink-0">
              {avatarUrl ? (
                <img src={avatarUrl} alt={chiste.author} className="w-full h-full object-cover" />
              ) : (
                <span className="text-[10px] font-bold text-amber-800 dark:text-amber-300">{getInitials(chiste.author)}</span>
              )}
            </div>
            <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">{chiste.author}</span>
          </div>

          <div className="border border-amber-200/80 dark:border-amber-800/40 rounded-xl p-3 bg-white/90 dark:bg-slate-900/80 text-xs font-medium text-slate-800 dark:text-slate-200 leading-relaxed">
            "{chiste.text}"
          </div>

          <div className="flex items-center gap-3 mt-2 text-[11px] font-medium text-slate-500 dark:text-slate-400">
            <span className="flex items-center gap-1">
              <ThumbsUp className="w-3.5 h-3.5 text-emerald-600" /> {chiste.likes || 0}
            </span>
            <span className="flex items-center gap-1">
              <ThumbsDown className="w-3.5 h-3.5 text-rose-600" /> {chiste.dislikes || 0}
            </span>
          </div>
        </div>

        {/* Lista Scrollable de Comentarios */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 min-h-[180px]">
          {isLoading ? (
            <div className="flex items-center justify-center py-8 text-xs font-medium text-slate-400">
              Cargando comentarios...
            </div>
          ) : comentarios.length > 0 ? (
            comentarios.map((item) => {
              const itemAvatar = getAvatarUrl(item.photo);
              return (
                <div
                  key={item.id}
                  className="border border-slate-100 dark:border-slate-800 rounded-xl p-3 bg-slate-50/70 dark:bg-slate-800/40 flex items-start gap-2.5"
                >
                  <div className="w-7 h-7 rounded-full border border-slate-200 dark:border-slate-700 bg-slate-200 dark:bg-slate-700 flex items-center justify-center overflow-hidden shrink-0 mt-0.5">
                    {itemAvatar ? (
                      <img src={itemAvatar} alt={item.author || "Usuario"} className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-[10px] font-bold text-slate-700 dark:text-slate-200">{getInitials(item.author || "Usuario")}</span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                        {item.author || "Empleado"}
                      </p>
                    </div>
                    <p className="text-xs font-normal text-slate-700 dark:text-slate-300 mt-1 leading-relaxed">
                      {item.comentario}
                    </p>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="text-center py-8 text-xs font-medium text-slate-400">
              Aún no hay comentarios. ¡Sé el primero en comentar!
            </div>
          )}
        </div>

        {/* Caja de Input Inferior: Comenta este chiste */}
        <form onSubmit={handleEnviar} className="p-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 flex items-center gap-2">
          <input
            type="text"
            value={nuevoComentario}
            onChange={(e) => setNuevoComentario(e.target.value)}
            placeholder="Comenta este chiste..."
            className="flex-1 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2 text-xs font-normal text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#004a99] bg-white dark:bg-slate-900"
          />
          <Button
            type="submit"
            disabled={!nuevoComentario.trim() || isSubmitting}
            className="bg-[#004a99] hover:bg-[#003875] text-white font-semibold text-xs h-9 px-4 rounded-xl flex items-center gap-1.5 shrink-0 transition-all"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Enviar</span>
          </Button>
        </form>
      </div>
    </div>
  );
}
