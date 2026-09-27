"use client";
import * as React from "react";
import { X, Trash2, Search, Smile } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { Chiste } from "@/types/noticia.types";

interface Props {
    open: boolean;
    onClose: () => void;
    chistes: Chiste[];
    onDelete: (id: number) => void;
}

export function GestionChistesModal({ open, onClose, chistes, onDelete }: Props) {
    const [filtro, setFiltro] = React.useState("");

    const chistesFiltrados = React.useMemo(() => {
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
        <div className="fixed inset-0 z-[250] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md">
            <div className="w-full max-w-4xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl overflow-hidden max-h-[85vh] flex flex-col">
                {/* Header */}
                <div className="bg-slate-900 dark:bg-slate-950 p-6 text-white flex items-center justify-between">
                    <div>
                        <h2 className="text-xl font-black uppercase">Gestión de Chistes</h2>
                        <p className="text-xs text-slate-400 mt-1">Administra todos los chistes publicados</p>
                    </div>
                    <button
                        onClick={onClose}
                        className="rounded-full bg-white/10 p-2 hover:bg-white/20 transition-colors"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Búsqueda */}
                <div className="p-4 border-b border-slate-200 dark:border-slate-800">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Buscar por texto o autor..."
                            value={filtro}
                            onChange={(e) => setFiltro(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0061bd]"
                        />
                    </div>
                </div>

                {/* Tabla */}
                <div className="flex-1 overflow-y-auto p-4">
                    {chistesFiltrados.length > 0 ? (
                        <div className="space-y-3">
                            {chistesFiltrados.map((chiste) => (
                                <div
                                    key={chiste.id}
                                    className="bg-slate-50 dark:bg-slate-800 rounded-2xl p-4 border border-slate-200 dark:border-slate-700 flex items-start justify-between gap-4"
                                >
                                    <div className="flex-1">
                                        <div className="flex items-center gap-2 mb-2">
                                            <Badge className="bg-[#004a99] text-white text-[9px] font-black uppercase">
                                                {chiste.author || "Usuario"}
                                            </Badge>
                                            <Badge
                                                variant="outline"
                                                className={`text-[9px] font-black uppercase ${chiste.estado === "aprobado"
                                                    ? "border-green-300 text-green-700 dark:border-green-800 dark:text-green-400"
                                                    : chiste.estado === "pendiente"
                                                        ? "border-amber-300 text-amber-700 dark:border-amber-800 dark:text-amber-400"
                                                        : "border-red-300 text-red-700 dark:border-red-800 dark:text-red-400"
                                                    }`}
                                            >
                                                {chiste.estado}
                                            </Badge>
                                        </div>
                                        <p className="text-sm text-slate-700 dark:text-slate-200 italic">"{chiste.text}"</p>
                                    </div>
                                    <Button
                                        onClick={() => onDelete(chiste.id)}
                                        variant="ghost"
                                        size="icon"
                                        className="h-10 w-10 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-xl"
                                    >
                                        <Trash2 size={18} />
                                    </Button>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-12 text-slate-400">
                            <Smile size={48} className="mx-auto mb-3 opacity-50" />
                            <p className="text-sm font-bold">No se encontraron chistes</p>
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900">
                    <Button onClick={onClose} className="w-full bg-[#004a99] hover:bg-[#003875] text-white font-black uppercase text-xs rounded-xl h-11">
                        Cerrar
                    </Button>
                </div>
            </div>
        </div>
    );
}