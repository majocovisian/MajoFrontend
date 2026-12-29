import { EtiquetaVendedorVodafone } from "@/components/shared/EtiquetaVendedorVodafone";
import * as React from "react";
import { Crown } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { EntradaRanking } from "@/types/ranking.types";
import { getInitials } from "@/lib/media";

interface PodioCardProps {
  id: number;
  pos: number;
  nombre: string;
  valor: string;
  avatar: string;
  avatarUrl?: string;
  cargo?: string;
  crown?: boolean;
  cardHeight: string;
  baseHeight: string;
  delay: string;
  borderColor: string;
  cardBg: string;
  badgeBg: string;
  textColor: string;
  baseColor: string;
}

function PodioCard({
  id,
  pos,
  nombre,
  valor,
  avatar,
  avatarUrl,
  cargo,
  crown = false,
  cardHeight,
  baseHeight,
  delay,
  borderColor,
  cardBg,
  badgeBg,
  textColor,
  baseColor,
}: PodioCardProps) {
  return (
    <div className="flex flex-col items-center">
      <div
        className="relative"
        style={{
          animation: "coin-spin 5.5s ease-in-out infinite",
          animationDelay: delay,
          transformStyle: "preserve-3d",
        }}
      >
        {crown && (
          <div className="absolute -top-7 left-1/2 -translate-x-1/2 animate-bounce z-20">
            <Crown size={22} className="text-yellow-400 fill-yellow-300" />
          </div>
        )}

        <Card
          className={`w-48 ${cardHeight} flex flex-col items-center justify-start pt-5 pb-4 px-3 gap-2 relative shadow-lg`}
          style={{
            background: cardBg,
            borderColor: borderColor,
            borderWidth: "1.5px",
            boxShadow: "0 18px 38px rgba(15, 23, 42, 0.38), inset 0 1px 0 rgba(255,255,255,0.2)",
          }}
        >
          <CardContent className="flex flex-col items-center gap-2 p-0 w-full">
            <div className="relative">
              <Avatar className="h-14 w-14 border-2 border-white/70 shadow">
                {avatarUrl && <AvatarImage src={avatarUrl} alt={nombre} className="object-cover" />}
                <AvatarFallback
                  className="text-base font-black"
                  style={{ background: badgeBg, color: textColor }}
                >
                  {avatar || getInitials(nombre)}
                </AvatarFallback>
              </Avatar>
              <div
                className="absolute -bottom-1 -right-1 h-5 w-5 rounded-full flex items-center justify-center text-[9px] font-black text-white shadow border-2 border-white"
                style={{ background: badgeBg }}
              >
                {pos}
              </div>
            </div>

            <p
              className="text-[10px] font-black uppercase tracking-wide text-center leading-tight mt-2 truncate w-full"
              style={{ color: textColor }}
            >
              {nombre}
            </p>
            <EtiquetaVendedorVodafone id={id} />

            {cargo && (
              <p className="text-[9px] text-center opacity-60 truncate w-full" style={{ color: textColor }}>
                {cargo}
              </p>
            )}

            <p className="text-[12px] font-black text-center" style={{ color: textColor }}>
              {valor}
            </p>
          </CardContent>
        </Card>
      </div>

      <div
        className={`w-48 ${baseHeight} rounded-t-none rounded-b-none flex items-center justify-center`}
        style={{ background: "transparent", borderRadius: "0 0 0 0" }}
      >
        <span className="text-slate-400 dark:text-slate-300 font-black text-lg drop-shadow-[0_0_10px_rgba(148,163,184,0.6)]">#{pos}</span>
      </div>
    </div>
  );
}

interface EntradaRankingExtended extends Omit<EntradaRanking, "cargo"> {
  avatarUrl?: string;
  cargo?: string;
}

interface RankingPodioProps {
  top3: EntradaRankingExtended[];
}

export const RankingPodio = React.memo(function RankingPodio({ top3 }: RankingPodioProps) {
  const [isDarkMode, setIsDarkMode] = React.useState(false);

  React.useEffect(() => {
    const syncTheme = () => {
      const root = document.documentElement;
      setIsDarkMode(root.classList.contains("dark"));
    };

    syncTheme();

    const observer = new MutationObserver(syncTheme);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    return () => observer.disconnect();
  }, []);

  if (!top3 || top3.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white/80 p-10 text-center text-sm font-semibold text-slate-500 dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-300">
        Aún no hay suficientes registros de ranking para este periodo.
      </div>
    );
  }

  if (top3.length < 3) return null;

  const configs = isDarkMode
    ? [
        {
          pos: 2,
          data: top3[1],
          cardHeight: "h-56",
          baseHeight: "h-10",
          delay: "0.3s",
          borderColor: "rgba(148, 163, 184, 0.9)",
          cardBg: "linear-gradient(180deg, #0f172a 0%, #111827 42%, #1e293b 100%)",
          badgeBg: "#94a3b8",
          textColor: "#e2e8f0",
          baseColor: "linear-gradient(to bottom, #94a3b8, #64748b)",
        },
        {
          pos: 1,
          data: top3[0],
          cardHeight: "h-64",
          baseHeight: "h-10",
          delay: "0s",
          borderColor: "rgba(251, 191, 36, 0.95)",
          cardBg: "linear-gradient(180deg, #1f2937 0%, #111827 42%, #0f172a 100%)",
          badgeBg: "#fbbf24",
          textColor: "#fef3c7",
          baseColor: "linear-gradient(to bottom, #fbbf24, #f59e0b)",
          crown: true,
        },
        {
          pos: 3,
          data: top3[2],
          cardHeight: "h-48",
          baseHeight: "h-10",
          delay: "0.6s",
          borderColor: "rgba(251, 146, 60, 0.9)",
          cardBg: "linear-gradient(180deg, #111827 0%, #1f2937 38%, #0f172a 100%)",
          badgeBg: "#fb923c",
          textColor: "#ffedd5",
          baseColor: "linear-gradient(to bottom, #d97706, #b45309)",
        },
      ]
    : [
        {
          pos: 2,
          data: top3[1],
          cardHeight: "h-56",
          baseHeight: "h-10",
          delay: "0.3s",
          borderColor: "#cbd5e1",
          cardBg: "linear-gradient(180deg, #f8fafc 0%, #e2e8f0 50%, #cbd5e1 100%)",
          badgeBg: "#94a3b8",
          textColor: "#0f172a",
          baseColor: "linear-gradient(to bottom, #c0c7d1, #8a99b5)",
        },
        {
          pos: 1,
          data: top3[0],
          cardHeight: "h-64",
          baseHeight: "h-10",
          delay: "0s",
          borderColor: "#fbbf24",
          cardBg: "linear-gradient(180deg, #fff7d6 0%, #fde68a 42%, #fbbf24 100%)",
          badgeBg: "#d97706",
          textColor: "#3f2d00",
          baseColor: "linear-gradient(to bottom, #fbbf24, #d97706)",
          crown: true,
        },
        {
          pos: 3,
          data: top3[2],
          cardHeight: "h-48",
          baseHeight: "h-10",
          delay: "0.6s",
          borderColor: "#d97706",
          cardBg: "linear-gradient(180deg, #fff7ed 0%, #fdba74 45%, #ea580c 100%)",
          badgeBg: "#a16207",
          textColor: "#3f2d00",
          baseColor: "linear-gradient(to bottom, #d97706, #a16207)",
        },
      ];

  return (
    <div className="relative">
      <div
        className="relative flex items-end justify-center gap-4 pt-10 pb-0"
        style={{ perspective: "1000px" }}
      >
        {configs.map((c) => (
          <PodioCard
            key={c.pos}
            pos={c.pos}
            id={c.data.empleadoId}
            nombre={c.data.nombre}
            valor={c.data.valor}
            avatar={c.data.avatar}
            avatarUrl={c.data.avatarUrl}
            cargo={c.data.cargo}
            crown={c.crown}
            cardHeight={c.cardHeight}
            baseHeight={c.baseHeight}
            delay={c.delay}
            borderColor={c.borderColor}
            cardBg={c.cardBg}
            badgeBg={c.badgeBg}
            textColor={c.textColor}
            baseColor={c.baseColor}
          />
        ))}
      </div>

      <div className="h-3 bg-gradient-to-r from-transparent via-slate-300 to-transparent rounded-full mx-8 shadow-md dark:via-white/20" />
    </div>
  );
});