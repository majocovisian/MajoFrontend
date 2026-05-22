import React from "react"
import { Card } from "@/components/ui/card"

interface DarkCardProps extends React.HTMLAttributes<HTMLDivElement> {
  title?: string
  subtitle?: string
  children: React.ReactNode
  withPadding?: boolean
  className?: string
}

/**
 * Componente Card con soporte automático para Dark Mode
 * Aplica automáticamente los estilos oscuros cuando la clase 'dark' está activa
 * 
 * Uso:
 * <DarkCard title="Mi Tarjeta">
 *   Contenido aquí
 * </DarkCard>
 */
export const DarkCard: React.FC<DarkCardProps> = ({
  title,
  subtitle,
  children,
  withPadding = true,
  className = "",
  ...props
}) => {
  return (
    <Card
      className={`
        border-slate-200 dark:border-slate-700
        bg-white dark:bg-slate-900
        shadow-md dark:shadow-lg
        rounded-xl transition-colors duration-300
        ${withPadding ? "p-4" : ""}
        ${className}
      `}
      {...props}
    >
      {title && (
        <div className="mb-4">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            {title}
          </h3>
          {subtitle && (
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
              {subtitle}
            </p>
          )}
        </div>
      )}
      <div className="text-slate-700 dark:text-slate-100">
        {children}
      </div>
    </Card>
  )
}

export default DarkCard
