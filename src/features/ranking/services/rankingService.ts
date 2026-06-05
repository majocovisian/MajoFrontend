import { asistenciaRankingMock, ventasRankingMock } from "@/mocks/ranking.mock";
import { EntradaRanking, MetricasRanking, TipoRanking } from "@/types/ranking.types";
import type { LayoutRole } from "@/features/layout/types/layout.types";

interface RankingScope {
  role?: LayoutRole;
  userId?: number;
}

function filterByScope(data: EntradaRanking[], scope?: RankingScope) {
  if (scope?.role !== "supervisor" || !scope.userId) return data;

  return data.filter((entry) => entry.supervisorId === scope.userId || entry.empleadoId === scope.userId);
}

export const rankingService = {
  getRankingData: (tipo: TipoRanking, scope?: RankingScope): EntradaRanking[] => {
    const source = tipo === "asistencia" ? asistenciaRankingMock : ventasRankingMock;
    return filterByScope(source, scope).map((entry, index) => ({ ...entry, pos: index + 1 }));
  },

  getMetricasRanking: (): MetricasRanking => {
    return {
      promedioAsistencia: "94.2%",
      ventasTotales: "S/. 184.5k",
      metaMensual: 82,
    };
  }
};
