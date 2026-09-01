import { kpiDataMock, chartDataByPeriodMock, recentActivityMock, topRankingMock, defaultEmployeeDataMock, initialDocumentsMock, initialReceiptsMock } from "@/mocks/dashboard.mock"
import { mockEmployeesDashboard} from "@/mocks/asistencia.mock"
import { KpiData, ChartDataByPeriod, RecentActivity, TopRanking, EmployeeUIData, DocumentInfo, ReceiptInfo } from "@/types/dashboard.types"

// Export service with proper typings that don't depend on typeof mock
export const dashboardService = {

  getInitialEmployeeStates: () => {
    return {
      "self": {
        shiftState: 'NOT_STARTED', // Listo para marcar entrada
        entradaStamp: null,
        salidaStamp: null,
        entradaTime: 0,
        salidaTime: 0,
        breakTime: 0,
        lunchTime: 0,
        bathTime: 1200, 
        overtimeSeconds: 0,
        history: [] // Historial vacío para limpiar la lista de la captura
      }
    }
  },



  getMockEmployees: () => mockEmployeesDashboard,
  getInitialEmployeeDb: (): Record<string, EmployeeUIData> => defaultEmployeeDataMock,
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
