"use client";

import React, { useState } from "react";
import { X, Send } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Props {
  open: boolean;
  onClose: () => void;
  onSubmit: (text: string) => Promise<void>;
}

export function SubirChisteModal({ open, onClose, onSubmit }: Props) {
  const [text, setText] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() || isSubmitting) return;

    setIsSubmitting(true);
    try {
      await onSubmit(text.trim());
      setText("");
      onClose();
    } catch (error) {
      console.error("Error al publicar chiste:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4 animate-in fade-in duration-200"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-xl overflow-hidden shadow-2xl p-6 relative flex flex-col gap-4"
      >
        {/* Header: Titulo + Botón X */}
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold tracking-wide uppercase text-slate-900 dark:text-white">
            Escribe tu chiste
          </h2>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 flex items-center justify-center text-slate-500 dark:text-slate-400 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Textarea Principal */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden bg-slate-50/70 dark:bg-slate-800/50 focus-within:bg-white dark:focus-within:bg-slate-900 focus-within:ring-2 focus-within:ring-[#004a99]">
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Escribe un chiste apto para todo público..."
              rows={5}
              maxLength={500}
              className="w-full p-4 text-xs sm:text-sm font-normal text-slate-800 dark:text-slate-100 bg-transparent resize-none focus:outline-none"
            />
            <div className="text-right px-4 pb-2 text-[10px] font-semibold text-slate-400">
              {text.length}/500
            </div>
          </div>

          {/* Footer: Cancelar y Enviar */}
          <div className="flex items-center justify-end gap-3 pt-1">
            <Button
              type="button"
              onClick={onClose}
              variant="outline"
              className="border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-semibold text-xs h-10 px-5 rounded-xl"
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={!text.trim() || isSubmitting}
              className="bg-[#004a99] hover:bg-[#003875] text-white font-semibold text-xs h-10 px-6 rounded-xl flex items-center gap-2 shadow-sm transition-all"
            >
              <Send className="w-4 h-4" />
              <span>{isSubmitting ? "Enviando..." : "Enviar"}</span>
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
