import { asistenciaRankingMock, ventasRankingMock } from "@/mocks/ranking.mock";
import { EntradaRanking, MetricasRanking, TipoRanking } from "@/types/ranking.types";

export const rankingService = {
  getRankingData: (tipo: TipoRanking): EntradaRanking[] => {
    return tipo === "asistencia" ? asistenciaRankingMock : ventasRankingMock;
  },

  getMetricasRanking: (): MetricasRanking => {
    return {
      promedioAsistencia: "94.2%",
      ventasTotales: "$184.5k",
      metaMensual: 82,
    };
  }
};
