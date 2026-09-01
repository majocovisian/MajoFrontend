"use client";

import * as React from "react";
import { Users, ShoppingCart, Medal, Trophy } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import type { TipoRanking } from "@/types/ranking.types";
import { useLayoutSession } from "@/features/layout/hooks/useLayoutSession";
import { useRanking } from "../hooks/useRanking";
import { RankingKpis } from "./RankingKpis";
import { RankingPodio } from "./RankingPodio";
import { RankingTable } from "./RankingTable";

export function RankingContainer() {
  const { role, user } = useLayoutSession();
  const {
    activeTab,
    setActiveTab,
    isLoading,
    currentTime,
    data,
    top3,
    metrics,
  } = useRanking(role, user.id);

  return (
    <div className="relative min-h-full w-full px-4 md:px-8 py-8 font-inter space-y-6 z-0 bg-slate-50 dark:bg-[#05070d]">
      {/* ── HEADER ── */}
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white px-5 py-4 text-left shadow-sm dark:border-slate-700 dark:bg-[#0f172a] dark:shadow-[0_0_0_1px_rgba(148,163,184,0.1),0_18px_40px_rgba(15,23,42,0.8)]">
        <div className="flex min-w-0 items-center gap-4 text-left">
          <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#004a99] text-white shadow-sm md:flex dark:bg-[#2563eb] dark:shadow-[0_0_20px_rgba(37,99,235,0.35)]">
            <Trophy size={22} />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] font-black uppercase tracking-[0.22em] text-[#0061bd] dark:text-blue-300">
              Desempeño
            </p>
            <h1 className="mt-1 truncate text-2xl font-black uppercase leading-none text-[#004a99] md:text-3xl dark:text-white">
              Ranking de Empleados
            </h1>
            <p className="mt-1 text-sm font-medium text-slate-500 dark:text-slate-300">
              {role === "supervisor"
                ? "Ranking filtrado solo para mi equipo"
                : activeTab === "asistencia"
                  ? "Asistencia de empleados y supervisores"
                  : "Ventas de todos los asesores"}
            </p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-2xl font-black leading-none text-[#004a99] tabular-nums md:text-3xl dark:text-white">
            {currentTime.toLocaleTimeString("es-PE", {
              hour: "2-digit",
              minute: "2-digit",
              hour12: true,
            }).replace('a. m.', 'AM').replace('p. m.', 'PM')}
          </p>
          <p className="mt-1 text-[11px] font-bold capitalize text-slate-500 dark:text-slate-300">
            {currentTime.toLocaleDateString("es-PE", {
              weekday: "long",
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </p>
        </div>
      </header>

      {/* TABS */}
      <div className="flex gap-2">
        {[
          { key: "asistencia", label: "Mejor Asistencia", icon: Users },
          { key: "ventas", label: "Mejores Ventas", icon: ShoppingCart },
        ].map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setActiveTab(key as TipoRanking)}
            className={`flex items-center gap-2 px-6 h-10 rounded-xl font-black text-[11px] uppercase tracking-tight transition-all duration-300
              ${
                activeTab === key
                  ? "bg-white text-black shadow-sm border border-slate-200 scale-105 dark:bg-[#111827] dark:text-white dark:border-slate-600 dark:shadow-[0_8px_30px_rgba(59,130,246,0.25)]"
                  : "bg-white border border-slate-200 text-slate-500 hover:bg-slate-100 hover:text-[#004a99] dark:bg-[#0b1220] dark:border-slate-700 dark:text-slate-300 dark:hover:bg-[#111827] dark:hover:text-white"
              }`}
          >
            <Icon size={14} />
            {label}
          </button>
        ))}
      </div>

      {/* PODIO */}
      {isLoading ? (
        <div className="flex items-end justify-center gap-4 pt-6 pb-2">
          {[120, 160, 100].map((h, i) => (
            <Skeleton
              key={i}
              className="rounded-2xl bg-slate-200 dark:bg-white/20"
              style={{ height: h, width: 112 }}
            />
          ))}
        </div>
      ) : (
        <RankingPodio top3={top3} />
      )}

      {/* BANNER DE STATS */}
      <RankingKpis metrics={metrics} tipo={activeTab} />

      {/* TABLA CON FILTROS */}
      <div className="pb-8">
        <div className="flex items-center gap-2 px-1 mb-3">
          <Medal size={16} className="text-[#004a99] dark:text-white/80" />
          <h4 className="text-[12px] font-black text-slate-700 uppercase tracking-wider dark:text-white">
            Tabla Completa —{" "}
            {activeTab === "asistencia" ? "Mejor Asistencia" : "Mejores Ventas"}
          </h4>
          <Badge className="bg-[#004a99]/10 text-[#004a99] border-none text-[9px] font-black uppercase px-2 dark:bg-white/20 dark:text-white">
            {data.length} registros
          </Badge>
        </div>
        {isLoading ? (
          <div className="space-y-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton
                key={i}
                className="h-12 w-full rounded-xl bg-slate-200 dark:bg-white/20"
              />
            ))}
          </div>
        ) : (
          <RankingTable data={data} tipo={activeTab} />
        )}
      </div>
    </div>
  );
}
