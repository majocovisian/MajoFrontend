import { kpiDataMock, chartDataByPeriodMock, recentActivityMock, topRankingMock, defaultEmployeeDataMock, initialDocumentsMock, initialReceiptsMock } from "@/mocks/dashboard.mock"
import { mockEmployeesDashboard, initialEmployeeStatesMock } from "@/mocks/asistencia.mock"
import { KpiData, ChartDataByPeriod, RecentActivity, TopRanking, EmployeeData, DocumentInfo, ReceiptInfo } from "@/types/dashboard.types"

// Export service with proper typings that don't depend on typeof mock
export const dashboardService = {
  getMockEmployees: () => mockEmployeesDashboard,
  getInitialEmployeeStates: () => initialEmployeeStatesMock,
  getInitialEmployeeDb: (): Record<string, EmployeeData> => defaultEmployeeDataMock,
  getInitialDocuments: (): DocumentInfo[] => initialDocumentsMock,
  getInitialReceipts: (): ReceiptInfo[] => initialReceiptsMock,
  getKpis: async (): Promise<KpiData[]> => {
    return new Promise((resolve) => {
      setTimeout(() => resolve(kpiDataMock), 500)
    })
  },
  
  getChartData: async (periodo: keyof ChartDataByPeriod = "semanal") => {
    return new Promise((resolve) => {
      setTimeout(() => resolve(chartDataByPeriodMock[periodo]), 500)
    })
  },
  
  getRecentActivity: async (): Promise<RecentActivity[]> => {
    return new Promise((resolve) => {
      setTimeout(() => resolve(recentActivityMock), 400)
    })
  },
  
  getTopRanking: async (): Promise<TopRanking[]> => {
    return new Promise((resolve) => {
      setTimeout(() => resolve(topRankingMock), 600)
    })
  }
}
