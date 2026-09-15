"use client";
import React from "react";
import { AlarmClock, Coffee, LogOut, Utensils } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";

interface ConfirmSalidaModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    loading?: boolean;
    onConfirm: () => void;
    tone?: "salida" | "break" | "almuerzo" | "extras"; // ✅ extras nuevo
    limiteMin?: number;
    textoCancelar?: string; // ✅ texto del botón izquierdo (default: "Cancelar")
    onCancelar?: () => void; // ✅ acción del botón izquierdo (default: cerrar)
}

export function ConfirmSalidaModal({
    open,
    onOpenChange,
    loading = false,
    onConfirm,
    tone = "salida",
    limiteMin,
    textoCancelar,
    onCancelar,
}: ConfirmSalidaModalProps) {
    const cfg = {
        salida: {
            Icon: LogOut,
            titulo: "¿Confirmar tu salida?",
            confirmar: "Sí, registrar salida",
            colorTitulo: "text-rose-600 dark:text-rose-400",
            colorBoton:
                "bg-gradient-to-br from-rose-500 to-red-700 hover:from-rose-400 hover:to-red-600 text-white",
        },
        break: {
            Icon: Coffee,
            titulo: "¿Confirmar tu break?",
            confirmar: "Sí, iniciar break",
            colorTitulo: "text-amber-600 dark:text-amber-400",
            colorBoton:
                "bg-gradient-to-br from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-white",
        },
        almuerzo: {
            Icon: Utensils,
            titulo: "¿Confirmar tu almuerzo?",
            confirmar: "Sí, iniciar almuerzo",
            colorTitulo: "text-cyan-600 dark:text-cyan-400",
            colorBoton:
                "bg-gradient-to-br from-cyan-500 to-sky-700 hover:from-cyan-400 hover:to-sky-600 text-white",
        },
        extras: {
            Icon: AlarmClock,
            titulo: "¿Harás horas extras?",
            confirmar: "Sí, haré horas extras",
            colorTitulo: "text-indigo-600 dark:text-indigo-400",
            colorBoton:
                "bg-gradient-to-br from-indigo-500 to-violet-700 hover:from-indigo-400 hover:to-violet-600 text-white",
        },
    }[tone];

    const { Icon } = cfg;

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md bg-white dark:bg-slate-900 border-slate-200 dark:border-white/10 text-slate-900 dark:text-white">
                <DialogHeader>
                    <DialogTitle className={`flex items-center gap-2 ${cfg.colorTitulo}`}>
                        <Icon size={18} /> {cfg.titulo}
                    </DialogTitle>
                    <DialogDescription className="text-slate-600 dark:text-slate-300">
                        {tone === "salida" && (
                            <>
                                Estás por registrar tu <strong>salida de hoy</strong>. Esta
                                acción no se puede deshacer. ¿Deseas continuar?
                            </>
                        )}
                        {(tone === "break" || tone === "almuerzo") && (
                            <>
                                Estás por iniciar tu{" "}
                                <strong>{tone === "break" ? "break" : "almuerzo"}</strong> de{" "}
                                <strong>{limiteMin ?? (tone === "break" ? 15 : 40)} minutos</strong>.
                                Es de <strong>uso único en el día</strong>: si lo inicias por
                                error, quedará consumido. ¿Deseas continuar?
                            </>
                        )}
                        {tone === "extras" && (
                            <>
                                Llegó tu hora de salida programada. Si te quedas, tus{" "}
                                <strong>horas laborales se congelan</strong> y empiezan a contar{" "}
                                <strong>horas extras</strong>. ¿Qué deseas hacer?
                            </>
                        )}
                    </DialogDescription>
                </DialogHeader>
                <div className="flex justify-end gap-3 pt-2">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={() => (onCancelar ? onCancelar() : onOpenChange(false))}
                        className={`rounded-full border-slate-300 dark:border-white/10 ${tone === "extras"
                                ? "border-rose-300 dark:border-rose-700/50 text-rose-600 dark:text-rose-400"
                                : ""
                            }`}
                    >
                        {textoCancelar ?? "Cancelar"}
                    </Button>
                    <Button
                        type="button"
                        disabled={loading}
                        onClick={onConfirm}
                        className={`rounded-full ${cfg.colorBoton}`}
                    >
                        {loading ? "Registrando..." : cfg.confirmar}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}