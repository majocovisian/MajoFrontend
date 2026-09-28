"use client";
import * as React from "react";
import { Gift, Sparkles, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { BirthdayConfetti } from "./BirthdayConfetti";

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
                className="flex-1 space-y-3 overflow-y-auto pr-1 no-scrollbar"
                style={{
                    scrollbarWidth: 'none', // Firefox
                    msOverflowStyle: 'none', // IE/Edge
                }}
            >
                {upcomingBirthdays.length > 0 ? (
                    upcomingBirthdays.map((item) => {
                        const isToday = item.diffDays === 0;
                        return (
                            <div
                                key={item.id}
                                className={`relative flex items-center gap-4 p-3.5 rounded-2xl border transition-transform duration-300 hover:scale-[1.02] ${isToday
                                        ? "bg-gradient-to-r from-pink-50 via-rose-50 to-amber-50 dark:from-pink-950/40 dark:via-rose-950/30 dark:to-amber-950/20 border-pink-300/70 dark:border-pink-500/40 shadow-md overflow-visible"
                                        : "bg-slate-50/70 dark:bg-slate-800/50 border-slate-100 dark:border-slate-700/50"
                                    }`}
                            >
                                {isToday && <BirthdayConfetti />}

                                <div className="relative z-10 shrink-0">
                                    {item.photo ? (
                                        <img
                                            src={item.photo}
                                            alt={item.name}
                                            className={`h-11 w-11 rounded-full object-cover shadow-sm ${isToday ? "ring-4 ring-pink-300/70 dark:ring-pink-500/50" : ""
                                                }`}
                                        />
                                    ) : (
                                        <div
                                            className={`relative h-11 w-11 rounded-full flex items-center justify-center font-black text-sm uppercase shadow-sm ${isToday
                                                    ? "bg-gradient-to-tr from-pink-500 via-rose-500 to-amber-400 text-white ring-4 ring-pink-300/70 dark:ring-pink-500/50 animate-pulse"
                                                    : "bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300"
                                                }`}
                                        >
                                            {item.name
                                                .split(" ")
                                                .map((n) => n[0])
                                                .join("")
                                                .slice(0, 2)}
                                            {isToday && (
                                                <span className="absolute -bottom-1.5 -right-1.5 text-sm drop-shadow">
                                                    🎂
                                                </span>
                                            )}
                                        </div>
                                    )}
                                </div>
                                <div className="relative z-10 flex-1 min-w-0">
                                    <p className="text-[11px] font-black text-slate-900 dark:text-white uppercase truncate">
                                        {item.name}
                                    </p>
                                    <p className="text-[9px] text-slate-400 dark:text-slate-500 font-bold uppercase truncate">
                                        {item.area}
                                    </p>
                                </div>
                                <div className="relative z-10 text-right shrink-0">
                                    <span className="text-[10px] font-black text-pink-600 dark:text-pink-400 block">
                                        {item.birthdayStr}
                                    </span>
                                    <span className="text-[8px] font-black uppercase text-slate-400 tracking-wider">
                                        {isToday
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
            <Button
                onClick={onViewAll}
                variant="ghost"
                className="w-full mt-4 text-pink-600 dark:text-pink-400 font-black text-[11px] uppercase border-t border-slate-100 dark:border-slate-800 pt-4 hover:bg-pink-50 dark:hover:bg-pink-950/20 transition-all rounded-xl"
            >
                Ver cumpleaños completos <ChevronRight size={16} className="ml-1" />
            </Button>
        </div>
    );
}