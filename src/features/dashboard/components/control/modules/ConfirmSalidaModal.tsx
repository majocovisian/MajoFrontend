"use client";
import React from "react";
import { Coffee, LogOut, Utensils } from "lucide-react";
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
    tone?: "salida" | "break" | "almuerzo"; // ✅ default: salida
    limiteMin?: number; // ✅ límite a mostrar en break/almuerzo
}

export function ConfirmSalidaModal({
    open,
    onOpenChange,
    loading = false,
    onConfirm,
    tone = "salida",
    limiteMin,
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
                        {tone === "salida" ? (
                            <>
                                Estás por registrar tu <strong>salida de hoy</strong>. Esta acción
                                no se puede deshacer. ¿Deseas continuar?
                            </>
                        ) : (
                            <>
                                Estás por iniciar tu{" "}
                                <strong>{tone === "break" ? "break" : "almuerzo"}</strong> de{" "}
                                <strong>{limiteMin ?? (tone === "break" ? 15 : 45)} minutos</strong>. Es
                                de <strong>uso único en el día</strong>: si lo inicias por error,
                                quedará consumido. ¿Deseas continuar?
                            </>
                        )}
                    </DialogDescription>
                </DialogHeader>
                <div className="flex justify-end gap-3 pt-2">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={() => onOpenChange(false)}
                        className="rounded-full border-slate-300 dark:border-white/10"
                    >
                        Cancelar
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