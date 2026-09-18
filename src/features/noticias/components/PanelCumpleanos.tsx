"use client";
import * as React from "react";
import { Gift, Sparkles, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

interface CumpleanosItem {
    id: string | number;
    name: string;
    area: string;
    photo?: string | null;
    birthdayStr: string;
    birthMonth: number;
    birthDay: number;
    diffDays: number;
}

interface Props {
    birthdays: CumpleanosItem[];
    isLoading?: boolean;
    onViewAll?: () => void;
}

export function PanelCumpleanos({ birthdays, isLoading, onViewAll }: Props) {
    const upcomingBirthdays = React.useMemo(() => {
        if (!birthdays || birthdays.length === 0) return [];

        const hoy = new Date();
        const currentYear = hoy.getFullYear();

        return birthdays
            .map((persona) => {
                const cumpleEsteAno = new Date(currentYear, persona.birthMonth - 1, persona.birthDay);
                let diffDays = Math.ceil((cumpleEsteAno.getTime() - hoy.getTime()) / (1000 * 60 * 60 * 24));
                if (diffDays < 0) diffDays += 365;

                return {
                    ...persona,
                    diffDays,
                };
            })
            .sort((a, b) => a.diffDays - b.diffDays)
            .slice(0, 5);
    }, [birthdays]);

    if (isLoading) {
        return (
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-xl h-[420px]">
                <Skeleton className="h-16 w-full rounded-2xl mb-6" />
                <div className="space-y-3">
                    <Skeleton className="h-14 w-full rounded-2xl" />
                    <Skeleton className="h-14 w-full rounded-2xl" />
                    <Skeleton className="h-14 w-full rounded-2xl" />
                </div>
            </div>
        );
    }

    return (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-xl h-[420px] flex flex-col">
            {/* Header */}
            <div className="flex items-center gap-3 mb-6 bg-gradient-to-r from-pink-500 to-rose-500 text-white p-4 rounded-2xl shadow-md">
                <div className="p-1.5 bg-white/20 rounded-lg">
                    <Gift size={20} className="animate-bounce" />
                </div>
                <div>
                    <h4 className="text-[12px] font-black uppercase tracking-widest leading-none">
                        Cumpleaños
                    </h4>
                    <p className="text-[9px] font-bold uppercase text-rose-100 mt-1">
                        Próximas celebraciones
                    </p>
                </div>
                <Sparkles size={16} className="ml-auto animate-pulse text-yellow-300" />
            </div>

            {/* Lista con scroll oculto */}
            <div
                className="flex-1 space-y-3 overflow-y-auto pr-1"
                style={{
                    scrollbarWidth: 'none', // Firefox
                    msOverflowStyle: 'none', // IE/Edge
                }}
            >
                {/* CSS para ocultar scrollbar en Chrome/Safari */}
                <style jsx>{`
          div::-webkit-scrollbar {
            display: none;
          }
        `}</style>

                {upcomingBirthdays.length > 0 ? (
                    upcomingBirthdays.map((item) => {
                        const isHoy = item.diffDays === 0;

                        return (
                            <div
                                key={item.id}
                                className={`flex items-center gap-3.5 p-3.5 rounded-2xl transition-all duration-300 ${
                                    isHoy
                                        ? "bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 text-slate-950 border-2 border-amber-300 dark:border-yellow-400 shadow-lg shadow-amber-500/25 scale-[1.02]"
                                        : "bg-slate-50/70 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700/50 hover:scale-[1.02]"
                                }`}
                            >
                                {item.photo ? (
                                    <img
                                        src={item.photo}
                                        alt={item.name}
                                        className={`h-11 w-11 rounded-full object-cover shadow-sm ${
                                            isHoy ? "ring-2 ring-slate-950" : ""
                                        }`}
                                    />
                                ) : (
                                    <div
                                        className={`h-11 w-11 rounded-full flex items-center justify-center font-black text-sm uppercase shadow-sm ${
                                            isHoy
                                                ? "bg-slate-950 text-amber-400 ring-2 ring-amber-200"
                                                : "bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300"
                                        }`}
                                    >
                                        {item.name
                                            .split(" ")
                                            .map((n) => n[0])
                                            .join("")
                                            .slice(0, 2)}
                                    </div>
                                )}
                                <div className="flex-1 min-w-0">
                                    <p
                                        className={`text-[11px] font-black uppercase truncate ${
                                            isHoy ? "text-slate-950" : "text-slate-900 dark:text-white"
                                        }`}
                                    >
                                        {item.name}
                                    </p>
                                    <p
                                        className={`text-[9px] font-bold uppercase truncate ${
                                            isHoy ? "text-amber-950/80" : "text-slate-400 dark:text-slate-500"
                                        }`}
                                    >
                                        {item.area}
                                    </p>
                                </div>
                                <div className="text-right shrink-0">
                                    <span
                                        className={`text-[10px] font-black block ${
                                            isHoy ? "text-slate-950" : "text-pink-600 dark:text-pink-400"
                                        }`}
                                    >
                                        {item.birthdayStr}
                                    </span>
                                    <span
                                        className={`text-[8px] font-black uppercase tracking-wider ${
                                            isHoy
                                                ? "bg-slate-950 text-amber-300 px-2 py-0.5 rounded-full inline-block mt-0.5"
                                                : "text-slate-400 dark:text-slate-500"
                                        }`}
                                    >
                                        {isHoy
                                            ? "¡Hoy! 🎉"
                                            : item.diffDays === 1
                                                ? "Mañana"
                                                : `En ${item.diffDays} días`}
                                    </span>
                                </div>
                            </div>
                        );
                    })
                ) : (
                    <p className="text-xs text-center font-bold text-slate-400 py-8">
                        No hay cumpleaños registrados
                    </p>
                )}
            </div>

            {/* Footer */}
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 shrink-0 mt-auto">
                <button
                    type="button"
                    onClick={onViewAll}
                    className="w-full py-2 px-3 flex items-center justify-center gap-1.5 text-pink-600 dark:text-pink-400 hover:text-pink-700 dark:hover:text-pink-300 font-black text-[11px] uppercase tracking-wider rounded-xl hover:bg-pink-50 dark:hover:bg-pink-950/20 transition-colors"
                >
                    <span>Ver cumpleaños completos</span>
                    <ChevronRight size={15} className="stroke-[2.5]" />
                </button>
            </div>
        </div>
    );
}