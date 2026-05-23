"use client"
import { useState, useEffect } from "react"
import { dashboardService } from "../services/dashboardService"
import { KpiData, RecentActivity, TopRanking } from "@/types/dashboard.types"

// Use clean interfaces instead of deriving from mocks
export function useDashboardKpis() {
  const [kpiData, setKpiData] = useState<KpiData[]>([])
  const [recentActivity, setRecentActivity] = useState<RecentActivity[]>([])
  const [topRanking, setTopRanking] = useState<TopRanking[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true)
        const [kpis, activity, ranking] = await Promise.all([
          dashboardService.getKpis(),
          dashboardService.getRecentActivity(),
          dashboardService.getTopRanking(),
        ])
        setKpiData(kpis)
        setRecentActivity(activity)
        setTopRanking(ranking)
      } catch (error) {
        console.error("Error fetching dashboard data", error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchData()
  }, [])

  return {
    kpiData,
    recentActivity,
    topRanking,
    isLoading
  }
}
