"use client";

import * as React from "react";
import { Sparkles, Users, DollarSign, Medal } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useRanking } from "../hooks/useRanking";
import { RankingKpis } from "./RankingKpis";
import { RankingPodio } from "./RankingPodio";
import { RankingTable } from "./RankingTable";

export function RankingContainer() {
  const {
    activeTab,
    setActiveTab,
    isLoading,
    currentTime,
    data,
    top3,
    metrics,
  } = useRanking();

  return (
    <div className="relative min-h-full w-full px-4 md:px-8 py-8 font-inter space-y-6 z-0">
      {/* FONDO OLIMPO MAJESTUOSO */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-sky-900/40 via-[#004a99] to-slate-900 pointer-events-none -z-20 rounded-2xl" />
      <div className="absolute top-0 inset-x-0 h-64 bg-gradient-to-b from-yellow-300/10 to-transparent pointer-events-none -z-10 rounded-t-2xl" />
      <div className="absolute -top-24 -left-24 w-96 h-96 bg-sky-400/20 rounded-full blur-[100px] pointer-events-none -z-10" />
      <div className="absolute top-1/4 -right-24 w-96 h-96 bg-amber-500/10 rounded-full blur-[120px] pointer-events-none -z-10" />

      {/* Estrellas decorativas */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl -z-10">
        {[...Array(6)].map((_, i) => (
          <Sparkles key={i} size={12 + i * 4} className="absolute text-yellow-100/20 animate-pulse"
            style={{ top: `${10 + i * 15}%`, left: `${5 + i * 17}%`, animationDelay: `${i * 0.4}s` }} />
        ))}
      </div>

      {/* HEADER */}
      <header className="flex flex-wrap justify-between items-start gap-4 pb-4 border-b border-white/20">
        <div className="space-y-1 text-left">
          <h1 className="text-3xl font-black tracking-tighter uppercase text-[#004a99] leading-none">
            Ranking de Empleados
          </h1>
          <p className="text-sm text-slate-500 font-medium">
            Panel de Rendimiento — <span className="font-black text-[#0061bd]">Covisian</span>
          </p>
        </div>
        <div className="text-right">
          <p className="text-3xl font-black text-[#004a99] leading-none tabular-nums">
            {currentTime.toLocaleTimeString("es-PE", { hour: "2-digit", minute: "2-digit", hour12: true })}
          </p>
          <p className="text-[11px] font-bold text-black mt-1 capitalize">
            {currentTime.toLocaleDateString("es-PE", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
          </p>
        </div>
      </header>

      {/* TABS */}
      <div className="flex gap-2">
        {[
          { key: "asistencia", label: "Mejor Asistencia", icon: Users },
          { key: "ventas", label: "Mejores Ventas", icon: DollarSign },
        ].map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setActiveTab(key as any)}
            className={`flex items-center gap-2 px-6 h-10 rounded-xl font-black text-[11px] uppercase tracking-tight transition-all duration-300
              ${activeTab === key 
                ? "bg-white/60 backdrop-blur-md text-black shadow-[0_8px_32px_rgba(0,0,0,0.5)] border border-white/40 scale-105" 
                : "bg-black/20 backdrop-blur-sm text-white/50 hover:bg-black/30 hover:text-white"}`}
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
            <Skeleton key={i} className="rounded-2xl bg-white/20" style={{ height: h, width: 112 }} />
          ))}
        </div>
      ) : (
        <RankingPodio top3={top3} />
      )}

      {/* BANNER DE STATS */}
      <RankingKpis metrics={metrics} />

      {/* TABLA CON FILTROS */}
      <div className="pb-8">
        <div className="flex items-center gap-2 px-1 mb-3">
          <Medal size={16} className="text-white/80" />
          <h4 className="text-[12px] font-black text-white uppercase tracking-wider">
            Tabla Completa — {activeTab === "asistencia" ? "Mejor Asistencia" : "Mejores Ventas"}
          </h4>
          <Badge className="bg-white/20 text-white border-none text-[9px] font-black uppercase px-2">
            {data.length} registros
          </Badge>
        </div>
        {isLoading ? (
          <div className="space-y-2">
            {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-12 w-full rounded-xl bg-white/20" />)}
          </div>
        ) : (
          <RankingTable data={data} tipo={activeTab} />
        )}
      </div>
    </div>
  );
}
