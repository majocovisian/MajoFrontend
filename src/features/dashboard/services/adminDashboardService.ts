import { api } from "@/lib/axios";
import type { PanelAdminResponse } from "@/types/dashboard.types";

const extraerBody = <T>(res: any): T => (res?.data ?? res) as T;

export const adminDashboardService = {
  getPanelAdmin: async (
    periodo: "diario" | "semanal" | "mensual" = "semanal",
  ): Promise<PanelAdminResponse> => {
    const res = await api.get(`/estadisticas/panel-admin`, {
      params: { periodo },
    });
    return extraerBody<PanelAdminResponse>(res);
  },
};
