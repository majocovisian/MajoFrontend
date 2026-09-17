"use client";
import * as React from "react";
import { Users, ShoppingCart, Medal, Trophy, Target, Flame } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import type { TipoRanking } from "@/types/ranking.types";
import { useLayoutSession } from "@/features/layout/hooks/useLayoutSession";
import { useRanking } from "../hooks/useRanking";
import { useMetaMensual } from "../hooks/useMetaMensual";
import { MetaMensualModal } from "./MetaMensualModal";
import { ReglasRankingModal } from "./ReglasRankingModal";
import { RankingKpis } from "./RankingKpis";
import { RankingPodio } from "./RankingPodio";
import { RankingTable } from "./RankingTable";

/* ✅ RELOJ AISLADO: solo este bloque tickea — el ranking NO re-renderiza cada segundo */
const RelojRanking = React.memo(function RelojRanking() {
  const [now, setNow] = React.useState(() => new Date());
  React.useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="text-right">
      <p
        suppressHydrationWarning
        className="text-2xl font-black leading-none text-[#004a99] tabular-nums md:text-3xl dark:text-white"
      >
        {now
          .toLocaleTimeString("es-PE", { hour: "2-digit", minute: "2-digit", hour12: true })
          .replace("a. m.", "AM")
          .replace("p. m.", "PM")}
      </p>
      <p
        suppressHydrationWarning
        className="mt-1 text-[11px] font-bold capitalize text-slate-500 dark:text-slate-300"
      >
        {now.toLocaleDateString("es-PE", {
          weekday: "long", day: "numeric", month: "long", year: "numeric",
        })}
      </p>
    </div>
  );
});

export function RankingContainer() {
  const { role, user } = useLayoutSession();
  const { activeTab, setActiveTab, isLoading, data, top3, metrics } = useRanking(role, user.id);

  // ✅✅ Meta mensual personalizable (mes/año actuales)
  const ahora = React.useMemo(() => new Date(), []);
  const mes = ahora.getMonth() + 1;
  const anio = ahora.getFullYear();
  const { meta, reload: reloadMeta } = useMetaMensual(mes, anio);
  const [modalMeta, setModalMeta] = React.useState(false);
  const [modalReglas, setModalReglas] = React.useState(false);

  // ✅ Solo admin ve el botón
  const esAdmin = String(role ?? "").toLowerCase().includes("admin");

  return (
    <div className="relative min-h-full w-full px-4 md:px-8 py-8 font-inter space-y-6 z-0 bg-slate-50 dark:bg-[#05070d]">
      {/* ── HEADER ─ */}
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
        <RelojRanking />
      </header>

      {/* ✅✅ TABS + BOTONES ACCIÓN */}
      <div className="flex flex-wrap items-center gap-2">
        {[
          { key: "asistencia", label: "Mejor Asistencia", icon: Users },
          { key: "ventas", label: "Mejores Ventas", icon: ShoppingCart },
        ].map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setActiveTab(key as TipoRanking)}
            className={`flex items-center gap-2 px-6 h-10 rounded-xl font-black text-[11px] uppercase tracking-tight transition-all duration-300
              ${activeTab === key
                ? "bg-white text-black shadow-sm border border-slate-200 scale-105 dark:bg-[#111827] dark:text-white dark:border-slate-600 dark:shadow-[0_8px_30px_rgba(59,130,246,0.25)]"
                : "bg-white border border-slate-200 text-slate-500 hover:bg-slate-100 hover:text-[#004a99] dark:bg-[#0b1220] dark:border-slate-700 dark:text-slate-300 dark:hover:bg-[#111827] dark:hover:text-white"
              }`}
          >
            <Icon size={14} />
            {label}
          </button>
        ))}

        {/* ✅ BOTÓN REGLAS Y PUNTOS (para todos los roles) */}
        <button
          type="button"
          onClick={() => setModalReglas(true)}
          className="ml-auto flex items-center gap-2 h-10 px-4 rounded-xl border border-amber-500/30 bg-gradient-to-r from-amber-500/10 to-orange-500/10 text-[11px] font-black uppercase tracking-tight text-amber-600 dark:text-amber-400 transition-all hover:scale-105 hover:bg-amber-500/20 cursor-pointer dark:border-amber-500/30 dark:bg-amber-950/30"
        >
          <Flame size={15} className="text-amber-500 animate-pulse" />
          Ver Reglas & Puntos
        </button>

        {/* ✅ BOTÓN ADMIN: Colocar meta mensual */}
        {esAdmin && (
          <button
            type="button"
            onClick={() => setModalMeta(true)}
            className="flex items-center gap-2 h-10 px-5 rounded-xl border border-[#004a99]/30 bg-white text-[11px] font-black uppercase tracking-tight text-[#004a99] transition-all hover:bg-[#004a99]/5 hover:scale-105 cursor-pointer dark:border-white/20 dark:bg-[#0b1220] dark:text-white dark:hover:bg-white/10"
          >
            <Target size={14} /> Colocar meta mensual
          </button>
        )}
      </div>

      {/* PODIO */}
      {isLoading ? (
        <div className="flex items-end justify-center gap-4 pt-6 pb-2">
          {[120, 160, 100].map((h, i) => (
            <Skeleton key={i} className="rounded-2xl bg-slate-200 dark:bg-white/20" style={{ height: h, width: 112 }} />
          ))}
        </div>
      ) : (
        <RankingPodio top3={top3} />
      )}

      {/* ✅ KPIs CON META DINÁMICA */}
      <RankingKpis metrics={metrics} tipo={activeTab} metaVentas={meta} />

      {/* TABLA */}
      <div className="pb-8">
        <div className="flex items-center gap-2 px-1 mb-3">
          <Medal size={16} className="text-[#004a99] dark:text-white/80" />
          <h4 className="text-[12px] font-black text-slate-700 uppercase tracking-wider dark:text-white">
            Tabla Completa — {activeTab === "asistencia" ? "Mejor Asistencia" : "Mejores Ventas"}
          </h4>
          <Badge className="bg-[#004a99]/10 text-[#004a99] border-none text-[9px] font-black uppercase px-2 dark:bg-white/20 dark:text-white">
            {data.length} registros
          </Badge>
        </div>
        {isLoading ? (
          <div className="space-y-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-12 w-full rounded-xl bg-slate-200 dark:bg-white/20" />
            ))}
          </div>
        ) : (
          <RankingTable data={data} tipo={activeTab} />
        )}
      </div>

      {/* ✅✅ MODAL REGLAS & PUNTOS */}
      <ReglasRankingModal open={modalReglas} onOpenChange={setModalReglas} />

      {/* ✅✅ MODAL META MENSUAL (solo admin) */}
      {esAdmin && (
        <MetaMensualModal
          open={modalMeta}
          onOpenChange={setModalMeta}
          mes={mes}
          anio={anio}
          valorActual={meta}
          onSaved={(v) => reloadMeta()}
        />
      )}
    </div>
  );
}