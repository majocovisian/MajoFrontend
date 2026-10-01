"use client";
import * as React from "react";
import { Calendar, PartyPopper, CheckCircle2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

interface Feriado {
    date: string;
    localName: string;
    name: string;
}

interface Props {
    todayHoliday?: Feriado | null;
    nextHoliday?: Feriado | null;
    isLoading?: boolean;
    formattedDate: string;
}

export function PanelFeriados({ todayHoliday, nextHoliday, isLoading, formattedDate }: Props) {
    if (isLoading) {
        return (
            <div className="space-y-4">
                <Skeleton className="h-32 w-full rounded-3xl" />
                <Skeleton className="h-32 w-full rounded-3xl" />
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {/* Hoy */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-lg flex flex-col justify-center items-center">
                <div
                    className={`mx-auto w-12 h-12 rounded-full flex items-center justify-center mb-3 ${todayHoliday
                            ? "bg-amber-100 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400"
                            : "bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400"
                        }`}
                >
                    {todayHoliday ? <PartyPopper size={24} /> : <Calendar size={24} />}
                </div>
                <p className="text-[10px] font-black text-blue-600 dark:text-blue-400 uppercase mb-1">
                    Hoy en España
                </p>
                <p className="text-xs font-bold capitalize text-slate-500 dark:text-slate-400 mb-2">
                    {formattedDate}
                </p>
                {todayHoliday ? (
                    <div className="space-y-1">
                        <span className="inline-block px-2.5 py-0.5 bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 text-[10px] font-black uppercase rounded-full">
                            ¡Día Festivo!
                        </span>
                        <h4 className="text-lg font-[1000] uppercase text-amber-600 dark:text-amber-400 leading-tight">
                            {todayHoliday.localName}
                        </h4>
                    </div>
                ) : (
                    <div className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400">
                        <CheckCircle2 size={16} />
                        <h4 className="text-sm font-black uppercase">Día Laboral Normal</h4>
                    </div>
                )}
            </div>

            {/* Próximo Feriado */}
            <div className="bg-slate-900 rounded-3xl p-6 text-white shadow-xl text-center border border-slate-800 flex flex-col justify-center items-center">
                <p className="text-[10px] font-black text-slate-400 uppercase mb-2 tracking-wider">
                    Próximo Feriado Laboral
                </p>
                {nextHoliday ? (
                    <>
                        <h4 className="text-lg font-black uppercase text-blue-400 leading-tight mb-2">
                            {nextHoliday.localName}
                        </h4>
                        <p className="text-xs font-bold capitalize text-slate-300">
                            {new Date(nextHoliday.date).toLocaleDateString("es-ES", {
                                weekday: "long",
                                day: "numeric",
                                month: "long",
                            })}
                        </p>
                    </>
                ) : (
                    <p className="text-xs font-bold text-slate-400">
                        No hay más feriados programados este año
                    </p>
                )}
            </div>
        </div>
    );
}