/***
 * EJEMPLO: Dashboard Layout mejorado con Dark Mode global
 * 
 * Este archivo muestra cómo estruturar un layout de dashboard
 * que automáticamente soporta Dark Mode en todos sus componentes
 */

import React from "react"
import { DarkCard } from "@/components/ui/dark-card"
import { DarkInput } from "@/components/ui/dark-input"
import { DarkSelect } from "@/components/ui/dark-select"
import { Button } from "@/components/ui/button"

/**
 * Componente de Filtros reutilizable
 * Hereda automáticamente todos los estilos de Dark Mode
 */
export function FiltersSection() {
  const [filters, setFilters] = React.useState({
    searchTerm: "",
    role: "",
    department: "",
  })

  const handleRoleChange = (value: string) => {
    setFilters(prev => ({ ...prev, role: value }))
  }

  const handleDeptChange = (value: string) => {
    setFilters(prev => ({ ...prev, department: value }))
  }

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFilters(prev => ({ ...prev, searchTerm: e.target.value }))
  }

  return (
    <DarkCard title="Filtros Avanzados" subtitle="Personaliza tu búsqueda">
      <div className="space-y-4">
        {/* Input de búsqueda */}
        <DarkInput
          label="Buscar"
          placeholder="Ingrese término de búsqueda..."
          value={filters.searchTerm}
          onChange={handleSearchChange}
          helperText="Busca por nombre o email"
        />

        {/* Fila de selects */}
        <div className="grid grid-cols-2 gap-4">
          <DarkSelect
            label="Rol"
            options={[
              { value: "", label: "Todos" },
              { value: "admin", label: "Administrador" },
              { value: "supervisor", label: "Supervisor" },
              { value: "user", label: "Usuario" },
            ]}
            onValueChange={handleRoleChange}
            value={filters.role}
          />

          <DarkSelect
            label="Departamento"
            options={[
              { value: "", label: "Todos" },
              { value: "rrhh", label: "RRHH" },
              { value: "systems", label: "Sistemas" },
              { value: "sales", label: "Ventas" },
            ]}
            onValueChange={handleDeptChange}
            value={filters.department}
          />
        </div>

        {/* Botones de acción */}
        <div className="flex gap-2 pt-4 border-t border-slate-200 dark:border-slate-700">
          <Button className="bg-blue-600 hover:bg-blue-700 text-white">
            Aplicar Filtros
          </Button>
          <Button variant="outline">Limpiar</Button>
        </div>
      </div>
    </DarkCard>
  )
}

/**
 * Componente de Tarjeta de Métrica
 * Se adapta automáticamente al modo oscuro
 */
interface MetricCardProps {
  title: string
  value: string | number
  unit?: string
  icon?: React.ReactNode
  trend?: "up" | "down" | "stable"
  trendValue?: string
}

export function MetricCard({
  title,
  value,
  unit,
  icon,
  trend,
  trendValue,
}: MetricCardProps) {
  return (
    <DarkCard withPadding className="col-span-1">
      <div className="flex justify-between items-start mb-4">
        <div>
          <p className="text-sm font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider">
            {title}
          </p>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-slate-900 dark:text-white">
              {value}
            </span>
            {unit && (
              <span className="text-sm text-slate-500 dark:text-slate-400">
                {unit}
              </span>
            )}
          </div>
        </div>
        {icon && (
          <div className="p-3 rounded-full bg-slate-100 dark:bg-slate-800">
            {icon}
          </div>
        )}
      </div>

      {trend && trendValue && (
        <div className={`
          text-sm font-semibold
          ${trend === "up" ? "text-green-600 dark:text-green-400" : ""}
          ${trend === "down" ? "text-red-600 dark:text-red-400" : ""}
          ${trend === "stable" ? "text-slate-600 dark:text-slate-400" : ""}
        `}>
          {trend === "up" && "↑"} {trend === "down" && "↓"} {trendValue}
        </div>
      )}
    </DarkCard>
  )
}

/**
 * Layout completo del dashboard
 * Todos los componentes heredan Dark Mode automáticamente
 */
export function DashboardLayout() {
  return (
    <div className="w-full min-h-screen p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-4xl font-bold text-slate-900 dark:text-white mb-2">
          Dashboard
        </h1>
        <p className="text-slate-600 dark:text-slate-300">
          Panel de control con Dark Mode automático
        </p>
      </div>

      {/* Sección de filtros */}
      <FiltersSection />

      {/* Métricas */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Total Empleados"
          value="125"
          trend="up"
          trendValue="+5 este mes"
        />
        <MetricCard
          title="Asistencias"
          value="98%"
          unit="%"
          trend="stable"
          trendValue="Estable"
        />
        <MetricCard
          title="Tardanzas"
          value="8"
          trend="down"
          trendValue="-2 que la semana pasada"
        />
        <MetricCard
          title="Faltas"
          value="3"
          trend="up"
          trendValue="+1 que el mes pasado"
        />
      </div>

      {/* Tabla ejemplo */}
      <DarkCard title="Empleados Recientes">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-700">
                <th className="text-left py-3 px-4 font-semibold text-slate-900 dark:text-white">
                  Nombre
                </th>
                <th className="text-left py-3 px-4 font-semibold text-slate-900 dark:text-white">
                  Rol
                </th>
                <th className="text-left py-3 px-4 font-semibold text-slate-900 dark:text-white">
                  Departamento
                </th>
                <th className="text-left py-3 px-4 font-semibold text-slate-900 dark:text-white">
                  Estado
                </th>
              </tr>
            </thead>
            <tbody>
              {[
                {
                  name: "Keneth David",
                  role: "Analista",
                  dept: "Sistemas",
                  status: "Activo",
                },
                {
                  name: "María López",
                  role: "Supervisora",
                  dept: "RRHH",
                  status: "Activo",
                },
                {
                  name: "Carlos Paredes",
                  role: "Auxiliar",
                  dept: "Operaciones",
                  status: "Licencia",
                },
              ].map((emp) => (
                <tr
                  key={emp.name}
                  className="border-b border-slate-100 dark:border-slate-700/50 hover:bg-slate-50 dark:hover:bg-slate-800/50"
                >
                  <td className="py-3 px-4 text-slate-900 dark:text-white">
                    {emp.name}
                  </td>
                  <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                    {emp.role}
                  </td>
                  <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                    {emp.dept}
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`
                        px-2 py-1 rounded text-xs font-semibold
                        ${
                          emp.status === "Activo"
                            ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                            : "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400"
                        }
                      `}
                    >
                      {emp.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </DarkCard>
    </div>
  )
}

export default DashboardLayout
