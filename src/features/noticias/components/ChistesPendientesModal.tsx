"use client";
import * as React from "react";
import { X, CheckCircle2, XCircle, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { Chiste } from "@/types/noticia.types";

interface Props {
    open: boolean;
    onClose: () => void;
    chistes: Chiste[];
    onApprove: (id: number | string) => void;
    onReject: (id: number | string) => void;
}

export function ChistesPendientesModal({ open, onClose, chistes, onApprove, onReject }: Props) {
    if (!open) return null;

    return (
        <div
            onClick={onClose}
            className="fixed inset-0 z-[250] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
        >
            <div
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-3xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl overflow-hidden max-h-[85vh] flex flex-col"
            >
                {/* Header */}
                <div className="bg-amber-500 p-6 text-white flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <Clock size={24} />
                        <div>
                            <h2 className="text-xl font-black uppercase">Chistes Pendientes</h2>
                            <p className="text-xs text-amber-100 mt-1">{chistes.length} chistes esperando aprobación</p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="rounded-full bg-white/20 p-2 hover:bg-white/30 transition-colors"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Lista */}
                <div className="flex-1 overflow-y-auto p-4 space-y-3">
                    {chistes.length > 0 ? (
                        chistes.map((chiste) => (
                            <div
                                key={chiste.id}
                                className="bg-amber-50 dark:bg-amber-950/20 rounded-2xl p-5 border border-amber-200 dark:border-amber-800"
                            >
                                <div className="flex items-start justify-between mb-3">
                                    <div>
                                        <Badge className="bg-amber-500 text-white text-[10px] font-black uppercase mb-2">
                                            {chiste.author || "Usuario"}
                                        </Badge>
                                        <p className="text-sm text-slate-700 dark:text-slate-200 italic mt-2">
                                            "{chiste.text}"
                                        </p>
                                        {chiste.motivoRevision && (
                                            <p className="text-[10px] text-amber-700 dark:text-amber-400 mt-2 font-bold">
                                                ⚠️ {chiste.motivoRevision}
                                            </p>
                                        )}
                                    </div>
                                </div>
                                <div className="flex justify-end gap-2 pt-3 border-t border-amber-200 dark:border-amber-800">
                                    <Button
                                        onClick={() => onReject(chiste.id)}
                                        variant="outline"
                                        className="h-9 rounded-xl text-red-600 border-red-300 hover:bg-red-50 text-xs font-black uppercase"
                                    >
                                        <XCircle size={14} className="mr-1.5" />
                                        Rechazar
                                    </Button>
                                    <Button
                                        onClick={() => onApprove(chiste.id)}
                                        className="h-9 rounded-xl bg-green-600 hover:bg-green-700 text-white text-xs font-black uppercase"
                                    >
                                        <CheckCircle2 size={14} className="mr-1.5" />
                                        Aprobar
                                    </Button>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="text-center py-12 text-slate-400">
                            <Clock size={48} className="mx-auto mb-3 opacity-50" />
                            <p className="text-sm font-bold">No hay chistes pendientes</p>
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