// src/features/dashboard/components/control/modules/PracticanteModule.tsx
"use client";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
    LogIn, LogOut, Coffee, Utensils, Smile, Receipt, ReceiptText,
    Timer, Briefcase, Play, AlertTriangle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { usePracticante } from "@/features/practicante/hooks/usePracticante";

interface Props {
    pract: ReturnType<typeof usePracticante>;
    isInBano?: boolean;
    banoCountdown?: string;
    onBanoClick?: () => void;
    onReturnBano?: () => void;
    onDocsClick?: () => void;
    onReceiptsClick: () => void;
    onFacturaClick: () => void;
}

// ✅ "Ahora" en hora Perú (evita desfase UTC vs hora Perú del backend)
function ahoraPeruMs(): number {
    const parts = new Intl.DateTimeFormat("en-US", {
        timeZone: "America/Lima",
        year: "numeric", month: "2-digit", day: "2-digit",
        hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false,
    }).formatToParts(new Date());
    const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "0";
    const h = get("hour") === "24" ? "0" : get("hour");
    return Date.UTC(+get("year"), +get("month") - 1, +get("day"), +h, +get("minute"), +get("second"));
}

// ✅✅ Límites iguales al rol empleado
const LIMITES_MIN: Record<"bano" | "break" | "almuerzo", number> = {
    bano: 20,
    break: 15,
    almuerzo: 45,
};

const fmtMS = (ms: number) => {
    const total = Math.max(0, Math.floor(Math.abs(ms) / 1000));
    const m = Math.floor(total / 60);
    const s = total % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
};

const btnBase =
    "h-20 font-black uppercase text-[10px] tracking-wider rounded-xl shadow-md transition-all duration-300 hover:scale-105 cursor-pointer flex flex-col justify-center items-center gap-1.5";
const btnOn =
    "bg-gradient-to-br from-emerald-500 to-teal-700 hover:from-emerald-400 hover:to-teal-600 text-white shadow-emerald-950/20";
const btnOff =
    "bg-slate-100 dark:bg-[#1f293d] border border-slate-200 dark:border-[#2e3f58] text-slate-400 dark:text-slate-500 cursor-not-allowed";
const btnVerdePausa =
    "bg-gradient-to-br from-green-500 to-emerald-600 text-white animate-pulse";
const btnReanudar =
    "bg-gradient-to-br from-sky-500 to-cyan-600 hover:from-sky-400 hover:to-cyan-500 text-white shadow-sky-950/20";

export function PracticanteModule({ pract, onReceiptsClick, onFacturaClick }: Props) {
    const [modalSalida, setModalSalida] = useState(false);
    const [modalPausa, setModalPausa] = useState<null | "bano" | "break" | "almuerzo">(null);
    const [tick, setTick] = useState(0);

    const { sesionAbierta, diaFinalizado, loading } = pract;
    const pausaActiva = pract.pausaActiva;
    const enPausaActiva =
        pausaActiva === "break" || pausaActiva === "almuerzo" || pausaActiva === "bano";

    const ocupado = Boolean(loading);
    const yaTrabajoHoy = pract.minutosHoy > 0;

    // ✅ Lógica de permisos de botones
    const puedeEntrada = !sesionAbierta && !diaFinalizado && !enPausaActiva && !ocupado;
    const puedeReanudarHoras = puedeEntrada && yaTrabajoHoy; // tras "Parar horas"
    const puedeSalida = sesionAbierta && !enPausaActiva && !ocupado;
    const puedePausar = sesionAbierta && !enPausaActiva && !ocupado;

    // ✅ Tick LOCAL de 1s SOLO mientras hay pausa activa (0 requests al VPS)
    useEffect(() => {
        if (!pausaActiva) return;
        const t = setInterval(() => setTick((x) => x + 1), 1000);
        return () => clearInterval(t);
    }, [pausaActiva]);

    // ✅ Baño: presupuesto RESTANTE (20 − usado hoy), no 20 fijos
    const banoRestanteMs = Math.max(
        0,
        LIMITES_MIN.bano * 60000 - (pract.banoUsadoSeg ?? 0) * 1000,
    );

    const pausaTimer = useMemo(() => {
        if (!pausaActiva || !pract.pausaInicio) return null;
        const limiteMs =
            pausaActiva === "bano"
                ? banoRestanteMs
                : LIMITES_MIN[pausaActiva] * 60000;
        const transcurridoMs = ahoraPeruMs() - new Date(pract.pausaInicio).getTime();
        const restanteMs = limiteMs - transcurridoMs;
        return { restanteMs, excedido: restanteMs < 0 };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [pausaActiva, pract.pausaInicio, banoRestanteMs, tick]);

    const countdownTxt = pausaTimer
        ? pausaTimer.excedido
            ? `+${fmtMS(pausaTimer.restanteMs)}`
            : fmtMS(pausaTimer.restanteMs)
        : "";

    const entradaLabel = sesionAbierta
        ? "CONTANDO"
        : diaFinalizado
            ? "DÍA FINALIZADO"
            : enPausaActiva
                ? "EN PAUSA"
                : yaTrabajoHoy
                    ? "REANUDAR TRABAJO"
                    : "ENTRADA";

    // ✅✅ HANDLERS MEMOIZADOS (evitan re-renders y arreglan el error de TypeScript)
    const confirmarPausa = useCallback(async () => {
        const tipo = modalPausa;
        setModalPausa(null);
        if (tipo) await pract.pausa(tipo);
    }, [modalPausa, pract]);

    const handleBano = useCallback(() => {
        if (pausaActiva === "bano") {
            pract.reanudar();
        } else {
            setModalPausa("bano");
        }
    }, [pausaActiva, pract]);

    const handleBreak = useCallback(() => {
        if (pausaActiva === "break") {
            pract.reanudar();
        } else {
            setModalPausa("break");
        }
    }, [pausaActiva, pract]);

    const handleAlmuerzo = useCallback(() => {
        if (pausaActiva === "almuerzo") {
            pract.reanudar();
        } else {
            setModalPausa("almuerzo");
        }
    }, [pausaActiva, pract]);

    const handleEntrada = useCallback(() => pract.entrada(), [pract]);

    const chip = sesionAbierta
        ? { txt: "● Contando", cls: "text-emerald-600 dark:text-emerald-400" }
        : pausaActiva === "bano"
            ? {
                txt: `❚❚ En baño ${countdownTxt}`,
                cls: pausaTimer?.excedido ? "text-rose-600 dark:text-rose-400" : "text-teal-600 dark:text-teal-400",
            }
            : pausaActiva
                ? {
                    txt: `❚❚ En ${pausaActiva} ${countdownTxt}`,
                    cls: pausaTimer?.excedido ? "text-rose-600 dark:text-rose-400" : "text-amber-600 dark:text-amber-400",
                }
                : diaFinalizado
                    ? { txt: "Día finalizado", cls: "text-rose-600 dark:text-rose-400" }
                    : { txt: "Sin sesión", cls: "text-slate-400 dark:text-slate-500" };

    return (
        <>
            {/* PANEL DE BOTONES */}
            <section className="bg-white dark:bg-[#151c2c] border border-slate-200 dark:border-[#243049] rounded-xl p-5 shadow-lg flex flex-col gap-4 text-slate-900 dark:text-white">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <h3 className="text-xs font-bold uppercase tracking-widest text-sky-600 dark:text-[#00e5ff] flex items-center gap-1.5">
                        <Briefcase size={14} /> Panel de Prácticas · conteo por horas
                    </h3>
                    <span className={cn("text-[10px] font-black uppercase tracking-widest", chip.cls)}>
                        {chip.txt}
                    </span>
                </div>

                {diaFinalizado && (
                    <div className="bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 rounded-lg p-3 text-center">
                        <p className="text-xs font-bold text-rose-600 dark:text-rose-400 uppercase tracking-wider">
                            Día finalizado
                        </p>
                        <p className="text-[10px] text-rose-500 dark:text-rose-300 mt-1">
                            Tus horas de hoy quedaron registradas. Vuelve mañana.
                        </p>
                    </div>
                )}

                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
                    {/* ✅ ENTRADA / REANUDAR: bloqueado durante pausa, activo al reanudar horas */}
                    <Button
                        onClick={handleEntrada}
                        disabled={!puedeEntrada && !puedeReanudarHoras}
                        className={cn(
                            btnBase,
                            puedeReanudarHoras ? btnReanudar : puedeEntrada ? btnOn : btnOff,
                        )}
                    >
                        {puedeReanudarHoras ? <Play size={22} /> : <LogIn size={22} />}
                        <span>{entradaLabel}</span>
                    </Button>

                    {/* ✅ BAÑO: modal + contador con presupuesto restante (20 − usado hoy) */}
                    <Button
                        onClick={handleBano}
                        disabled={pausaActiva === "bano" ? false : !puedePausar}
                        className={cn(
                            btnBase,
                            pausaActiva === "bano"
                                ? btnVerdePausa
                                : puedePausar
                                    ? "bg-gradient-to-br from-purple-500 to-indigo-700 text-white"
                                    : btnOff,
                        )}
                    >
                        <Smile size={22} />
                        <span>{pausaActiva === "bano" ? "RETORNO BAÑO" : "IR AL BAÑO"}</span>
                        {pausaActiva === "bano" ? (
                            countdownTxt && (
                                <span
                                    className={cn(
                                        "text-[11px] font-mono font-bold tracking-wider",
                                        pausaTimer?.excedido ? "text-red-200" : "text-white/90",
                                    )}
                                >
                                    {countdownTxt}
                                </span>
                            )
                        ) : (
                            <span
                                className={cn(
                                    "text-[11px] font-mono font-bold tracking-wider",
                                    puedePausar ? "text-white/90" : "text-slate-400",
                                )}
                            >
                                {fmtMS(banoRestanteMs)} DISP.
                            </span>
                        )}
                    </Button>

                    {/* ✅ BREAK: modal + uso único diario + contador 15 min */}
                    <Button
                        onClick={handleBreak}
                        disabled={pausaActiva === "break" ? false : !puedePausar || pract.breakUsado}
                        className={cn(
                            btnBase,
                            pausaActiva === "break"
                                ? btnVerdePausa
                                : !puedePausar || pract.breakUsado
                                    ? btnOff
                                    : "bg-gradient-to-br from-amber-500 to-orange-600 text-white",
                        )}
                    >
                        <Coffee size={22} />
                        <span>
                            {pausaActiva === "break"
                                ? "FIN BREAK"
                                : pract.breakUsado
                                    ? "BREAK USADO"
                                    : "INICIAR BREAK"}
                        </span>
                        {pausaActiva === "break" && countdownTxt && (
                            <span
                                className={cn(
                                    "text-[11px] font-mono font-bold tracking-wider",
                                    pausaTimer?.excedido ? "text-red-200" : "text-white/90",
                                )}
                            >
                                {countdownTxt}
                            </span>
                        )}
                    </Button>

                    {/* ✅ ALMUERZO: modal + uso único diario + contador 45 min */}
                    <Button
                        onClick={handleAlmuerzo}
                        disabled={pausaActiva === "almuerzo" ? false : !puedePausar || pract.almuerzoUsado}
                        className={cn(
                            btnBase,
                            pausaActiva === "almuerzo"
                                ? btnVerdePausa
                                : !puedePausar || pract.almuerzoUsado
                                    ? btnOff
                                    : "bg-gradient-to-br from-cyan-500 to-sky-700 text-white",
                        )}
                    >
                        <Utensils size={22} />
                        <span>
                            {pausaActiva === "almuerzo"
                                ? "FIN ALMUERZO"
                                : pract.almuerzoUsado
                                    ? "ALMUERZO USADO"
                                    : "INICIAR ALMUERZO"}
                        </span>
                        {pausaActiva === "almuerzo" && countdownTxt && (
                            <span
                                className={cn(
                                    "text-[11px] font-mono font-bold tracking-wider",
                                    pausaTimer?.excedido ? "text-red-200" : "text-white/90",
                                )}
                            >
                                {countdownTxt}
                            </span>
                        )}
                    </Button>

                    {/* SALIDA */}
                    <Button
                        onClick={() => setModalSalida(true)}
                        disabled={!puedeSalida}
                        className={cn(
                            btnBase,
                            puedeSalida
                                ? "bg-gradient-to-br from-rose-500 to-red-700 text-white shadow-rose-950/20"
                                : btnOff,
                        )}
                    >
                        <LogOut size={22} /> <span>SALIDA</span>
                    </Button>

                    <Button
                        onClick={onReceiptsClick}
                        className={cn(btnBase, "bg-linear-to-br from-fuchsia-600 to-purple-800 text-white border border-fuchsia-500/20")}
                    >
                        <Receipt size={22} /> <span>REC. HONORARIOS</span>
                    </Button>
                    <Button
                        onClick={onFacturaClick}
                        className={cn(btnBase, "bg-linear-to-br from-sky-500 to-cyan-700 text-white border border-sky-500/20")}
                    >
                        <ReceiptText size={22} /> <span>VER FACTURA</span>
                    </Button>
                </div>
            </section>

            {/* RESUMEN SEMANAL */}
            <section className="bg-white dark:bg-[#151c2c] border border-slate-200 dark:border-[#243049] rounded-xl p-5 shadow-lg text-slate-900 dark:text-white">
                <h3 className="text-xs font-bold uppercase tracking-widest text-sky-600 dark:text-[#00e5ff] flex items-center gap-1.5">
                    <Timer size={14} /> Resumen semanal
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-4">
                    <div
                        className={cn(
                            "bg-slate-50 dark:bg-[#0b0f19] border rounded-lg p-3 text-center",
                            sesionAbierta
                                ? "border-sky-300 dark:border-sky-700/50"
                                : "border-slate-200 dark:border-[#243049]",
                        )}
                    >
                        <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">
                            Horas Hoy
                        </p>
                        <p className="mt-1 text-lg font-black font-mono tabular-nums text-sky-600 dark:text-[#00e5ff]">
                            {pract.fmtHM(pract.minutosHoy)}
                        </p>
                    </div>
                    <div className="bg-slate-50 dark:bg-[#0b0f19] border border-slate-200 dark:border-[#243049] rounded-lg p-3 text-center">
                        <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">
                            Horas Semana
                        </p>
                        <p className="mt-1 text-lg font-black font-mono tabular-nums text-sky-600 dark:text-[#00e5ff]">
                            {pract.fmtHM(pract.minutosSemana)}
                        </p>
                    </div>
                    <div
                        className={cn(
                            "bg-slate-50 dark:bg-[#0b0f19] border rounded-lg p-3 text-center",
                            pract.debidasSemana > 0
                                ? "border-rose-300 dark:border-rose-700/50"
                                : "border-emerald-300 dark:border-emerald-700/50",
                        )}
                    >
                        <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">
                            Horas Debidas
                        </p>
                        <p
                            className={cn(
                                "mt-1 text-lg font-black font-mono tabular-nums",
                                pract.debidasSemana > 0
                                    ? "text-rose-600 dark:text-rose-400"
                                    : "text-emerald-600 dark:text-emerald-400",
                            )}
                        >
                            {pract.fmtHM(pract.debidasSemana)}
                        </p>
                        <p className="text-[8px] font-bold text-slate-400">Meta: 40h semanales</p>
                    </div>
                </div>
            </section>

            {/* ✅✅ MODAL DE ADVERTENCIA (break/almuerzo/baño) */}
            <Dialog open={!!modalPausa} onOpenChange={(v) => !v && setModalPausa(null)}>
                <DialogContent className="sm:max-w-sm p-6 rounded-2xl border-none shadow-2xl">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2 text-amber-600 dark:text-amber-400">
                            <AlertTriangle size={18} />
                            {modalPausa === "bano"
                                ? "¿Ir al baño?"
                                : modalPausa === "break"
                                    ? "¿Iniciar break?"
                                    : "¿Iniciar almuerzo?"}
                        </DialogTitle>
                        <DialogDescription className="text-slate-600 dark:text-slate-300">
                            Se pausará tu conteo de horas. Tiempo permitido:{" "}
                            <b>{LIMITES_MIN[modalPausa ?? "bano"]} minutos</b>. El exceso quedará marcado en
                            tu reporte.
                            {modalPausa !== "bano" && " Recuerda: es de uso único por día."}
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-2 pt-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setModalPausa(null)}
                            className="rounded-full border-slate-300 dark:border-white/10"
                        >
                            Cancelar
                        </Button>
                        <Button
                            type="button"
                            disabled={Boolean(loading)}
                            onClick={confirmarPausa}
                            className="rounded-full bg-gradient-to-br from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-white"
                        >
                            Sí, iniciar · pausa mi conteo
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>

            {/* MODAL DE SALIDA */}
            <Dialog open={modalSalida} onOpenChange={setModalSalida}>
                <DialogContent className="sm:max-w-md bg-white dark:bg-slate-900 border-slate-200 dark:border-white/10 text-slate-900 dark:text-white rounded-2xl p-6">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2 text-rose-600 dark:text-rose-400">
                            <LogOut size={18} /> ¿Qué deseas hacer?
                        </DialogTitle>
                        <DialogDescription className="text-slate-600 dark:text-slate-300">
                            Congela el conteo para reanudar más tarde, o finaliza tu día de prácticas.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-3 pt-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setModalSalida(false)}
                            className="rounded-full border-slate-300 dark:border-white/10"
                        >
                            Cancelar
                        </Button>
                        <Button
                            type="button"
                            disabled={Boolean(loading)}
                            onClick={async () => {
                                setModalSalida(false);
                                await pract.pararHoras();
                            }}
                            className="rounded-full bg-gradient-to-br from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-white"
                        >
                            <Timer size={16} className="mr-2" /> Parar horas · congelar conteo
                        </Button>
                        <Button
                            type="button"
                            disabled={Boolean(loading)}
                            onClick={async () => {
                                setModalSalida(false);
                                await pract.finalizarDia();
                            }}
                            className="rounded-full bg-gradient-to-br from-rose-500 to-red-700 hover:from-rose-400 hover:to-red-600 text-white"
                        >
                            <LogOut size={16} className="mr-2" /> Finalizar día
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
}