import * as React from "react";
import { Crown } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { EntradaRanking } from "@/types/ranking.types";

interface PodioCardProps {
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
          style={{ background: cardBg, borderColor: borderColor, borderWidth: "1.5px" }}
        >
          <CardContent className="flex flex-col items-center gap-2 p-0 w-full">
            <div className="relative">
              <Avatar className="h-14 w-14 border-2 border-white/70 shadow">
                {avatarUrl && <AvatarImage src={avatarUrl} alt={nombre} className="object-cover" />}
                <AvatarFallback
                  className="text-base font-black"
                  style={{ background: badgeBg, color: textColor }}
                >
                  {avatar}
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
              className="text-[10px] font-black uppercase tracking-wide text-center leading-tight mt-2"
              style={{ color: textColor }}
            >
              {nombre}
            </p>

            {cargo && (
              <p className="text-[9px] text-center opacity-60" style={{ color: textColor }}>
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
        <span className="text-white font-black text-lg">#{pos}</span>
      </div>
    </div>
  );
}

interface EntradaRankingExtended extends EntradaRanking {
  avatarUrl?: string;
  cargo?: string;
}

interface RankingPodioProps {
  top3: EntradaRankingExtended[];
}

export function RankingPodio({ top3 }: RankingPodioProps) {
  if (top3.length < 3) return null;

  const configs = [
    {
      // 2do lugar
      pos: 2,
      data: top3[1],
      cardHeight: "h-55",
      baseHeight: "h-10",
      delay: "0.3s",
      borderColor: "#94a3b8",
      cardBg: "linear-gradient(160deg, #f1f5f9 0%, #e2e8f0 60%, #94a3b8 100%)",
      badgeBg: "#64748b",
      textColor: "#334155",
      baseColor: "linear-gradient(to bottom, #94a3b8, #64748b)",
    },
    {
      // 1er lugar
      pos: 1,
      data: top3[0],
      cardHeight: "h-70",
      baseHeight: "h-10",
      delay: "0s",
      borderColor: "#fbbf24",
      cardBg: "linear-gradient(160deg, #fef9c3 0%, #fde68a 60%, #fbbf24 100%)",
      badgeBg: "#f59e0b",
      textColor: "#78350f",
      baseColor: "linear-gradient(to bottom, #fbbf24, #f59e0b)",
      crown: true,
    },
    {
      // 3er lugar
      pos: 3,
      data: top3[2],
      cardHeight: "h-45",
      baseHeight: "h-10",
      delay: "0.6s",
      borderColor: "#b45309",
      cardBg: "linear-gradient(160deg, #fef3c7 0%, #fcd34d 40%, #b45309 100%)",
      badgeBg: "#b45309",
      textColor: "#451a03",
      baseColor: "linear-gradient(to bottom, #d97706, #b45309)",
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
}