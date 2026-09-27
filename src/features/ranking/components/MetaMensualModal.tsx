"use client";
import * as React from "react";
import { Target, Loader2 } from "lucide-react";
import {
    Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { metaService } from "../services/metaService";

const MESES = [
    "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
    "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre",
];

interface Props {
    open: boolean;
    onOpenChange: (v: boolean) => void;
    mes: number;
    anio: number;
    valorActual: number;
    onSaved: (valor: number) => void;
}

export function MetaMensualModal({
    open, onOpenChange, mes, anio, valorActual, onSaved,
}: Props) {
    const [valor, setValor] = React.useState(String(valorActual));
    const [saving, setSaving] = React.useState(false);
    const [error, setError] = React.useState<string | null>(null);

    React.useEffect(() => {
        if (open) {
            setValor(String(valorActual));
            setError(null);
        }
    }, [open, valorActual]);

    const guardar = async () => {
        const n = Math.round(Number(valor));
        if (!Number.isFinite(n) || n <= 0) {
            setError("Ingresa un número válido mayor a 0");
            return;
        }
        setSaving(true);
        setError(null);
        try {
            const v = await metaService.setMeta(mes, anio, n);
            onSaved(v);
            onOpenChange(false);
        } catch {
            setError("No se pudo guardar la meta. Verifica tu sesión.");
        } finally {
            setSaving(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-sm p-6 rounded-2xl border-none shadow-2xl bg-white dark:bg-[#0f172a]">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2 text-[#004a99] dark:text-white">
                        <Target size={18} /> Meta mensual de ventas · {MESES[mes - 1]} {anio}
                    </DialogTitle>
                    <DialogDescription className="text-slate-600 dark:text-slate-300">
                        Meta actual: <b>{valorActual} ventas</b>. Cámbiala y presiona guardar; se
                        aplica al ranking "Mejores Ventas" de este mes.
                    </DialogDescription>
                </DialogHeader>

                <div className="grid gap-3 pt-2">
                    <div className="flex flex-col gap-2">
                        <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">
                            Ventas objetivo del mes
                        </Label>
                        <Input
                            type="number"
                            min={1}
                            value={valor}
                            onChange={(e) => setValor(e.target.value)}
                            onKeyDown={(e) => e.key === "Enter" && guardar()}
                            className="h-12 text-center text-xl font-black border-slate-200 dark:border-slate-700"
                        />
                    </div>

                    {error && (
                        <p className="text-xs font-bold text-red-600 dark:text-red-400">
                            {error}
                        </p>
                    )}

                    <div className="grid gap-2 pt-1">
                        <Button
                            variant="outline"
                            onClick={() => onOpenChange(false)}
                            className="rounded-full border-slate-300 dark:border-white/10"
                        >
                            Cancelar
                        </Button>
                        <Button
                            disabled={saving}
                            onClick={guardar}
                            className="rounded-full bg-[#004a99] hover:bg-[#003a7a] text-white dark:bg-blue-600 dark:hover:bg-blue-500"
                        >
                            {saving && <Loader2 size={16} className="mr-2 animate-spin" />}
                            Guardar meta
                        </Button>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}