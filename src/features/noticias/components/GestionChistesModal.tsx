"use client";

import React, { useState, useMemo } from "react";
import { X, Trash2, Search, Eye, EyeOff, Smile } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Chiste } from "@/types/noticia.types";

interface Props {
  open: boolean;
  onClose: () => void;
  chistes: Chiste[];
  onDelete: (id: number | string) => void;
  onHide?: (id: number | string) => void;
  onUnhide?: (id: number | string) => void;
}

export function GestionChistesModal({ open, onClose, chistes, onDelete, onHide, onUnhide }: Props) {
  const [filtro, setFiltro] = useState("");

  const chistesFiltrados = useMemo(() => {
    if (!Array.isArray(chistes)) return [];
    return chistes.filter((c) => {
      const texto = c?.text?.toLowerCase() || "";
      const autor = c?.author?.toLowerCase() || "";
      const busqueda = filtro.toLowerCase();
      return texto.includes(busqueda) || autor.includes(busqueda);
    });
  }, [chistes, filtro]);

  if (!open) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4 animate-in fade-in duration-200"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-4xl overflow-hidden shadow-2xl flex flex-col max-h-[85vh]"
      >
        {/* Header */}
        <div className="bg-slate-900 dark:bg-slate-950 p-5 text-white flex items-center justify-between border-b border-slate-800">
          <div>
            <h2 className="text-base sm:text-lg font-bold uppercase tracking-wide">Gestión de Chistes</h2>
            <p className="text-xs text-slate-300">Administra, oculta o desoculta chistes publicados</p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Buscador */}
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Buscar por texto o autor..."
              value={filtro}
              onChange={(e) => setFiltro(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm font-normal text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#004a99]"
            />
          </div>
        </div>

        {/* Lista de chistes */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {chistesFiltrados.length > 0 ? (
            chistesFiltrados.map((chiste) => {
              const esOculto = Boolean(chiste.oculto || chiste.estado === "oculto");

              return (
                <div
                  key={chiste.id}
                  className={`border rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm transition-all ${
                    esOculto
                      ? "bg-amber-50/40 dark:bg-amber-950/20 border-amber-200 dark:border-amber-800/50 opacity-90"
                      : "bg-white dark:bg-slate-800/40 border-slate-200 dark:border-slate-800"
                  }`}
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                      <span className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-[10px] font-semibold uppercase px-2.5 py-0.5 rounded-md border border-slate-200 dark:border-slate-700">
                        {chiste.author || "Usuario"}
                      </span>
                      {esOculto && (
                        <span className="bg-amber-100 dark:bg-amber-900/60 text-amber-800 dark:text-amber-300 text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-md border border-amber-300 dark:border-amber-700">
                          Oculto
                        </span>
                      )}
                    </div>
                    <p className="text-xs sm:text-sm font-normal text-slate-700 dark:text-slate-300">
                      "{chiste.text}"
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {esOculto ? (
                      <Button
                        onClick={() => onUnhide?.(chiste.id)}
                        variant="outline"
                        className="border border-emerald-200 dark:border-emerald-800/60 bg-white dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400 font-semibold text-xs h-9 px-3 rounded-xl flex items-center gap-1 transition-colors"
                      >
                        <Eye className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                        <span>Desocultar</span>
                      </Button>
                    ) : (
                      onHide && (
                        <Button
                          onClick={() => onHide(chiste.id)}
                          variant="outline"
                          className="border border-amber-200 dark:border-amber-800/60 bg-white dark:bg-slate-800 hover:bg-amber-50 dark:hover:bg-amber-950/30 text-amber-700 dark:text-amber-400 font-semibold text-xs h-9 px-3 rounded-xl flex items-center gap-1 transition-colors"
                        >
                          <EyeOff className="w-4 h-4" />
                          <span>Ocultar</span>
                        </Button>
                      )
                    )}

                    <Button
                      onClick={() => onDelete(chiste.id)}
                      variant="outline"
                      className="border border-rose-200 dark:border-rose-900/50 bg-white dark:bg-slate-800 hover:bg-rose-50 dark:hover:bg-rose-950/30 text-rose-600 dark:text-rose-400 font-semibold text-xs h-9 px-3 rounded-xl flex items-center gap-1 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                      <span>Eliminar</span>
                    </Button>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="text-center py-12 text-slate-400 flex flex-col items-center gap-2">
              <Smile className="w-10 h-10 text-slate-300 dark:text-slate-600" />
              <p className="text-xs font-medium uppercase">No se encontraron chistes</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}