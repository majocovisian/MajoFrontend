import React from "react"

interface DarkTextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string
  error?: string
  helperText?: string
  containerClassName?: string
}

/**
 * Componente Textarea con soporte automático para Dark Mode
 * Aplica automáticamente los estilos oscuros cuando la clase 'dark' está activa
 * 
 * Características:
 * - Fondo oscuro en modo dark
 * - Texto blanco en modo dark
 * - Bordes sutiles
 * - Estados de focus mejorados
 * - Resize automático opcional
 * 
 * Uso:
 * <DarkTextarea
 *   label="Comentarios"
 *   placeholder="Ingrese sus comentarios..."
 *   rows={4}
 * />
 */
export const DarkTextarea = React.forwardRef<HTMLTextAreaElement, DarkTextareaProps>(
  ({ label, error, helperText, containerClassName = "", className = "", ...props }, ref) => {
    return (
      <div className={`w-full space-y-1.5 ${containerClassName}`}>
        {label && (
          <label className="text-sm font-semibold text-slate-700 dark:text-slate-200 block">
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          className={`
            w-full px-3 py-2 rounded-lg
            bg-slate-50 dark:bg-slate-800
            text-slate-900 dark:text-white
            border border-slate-200 dark:border-slate-700
            placeholder-slate-500 dark:placeholder-slate-400
            focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50
            focus:border-blue-500 dark:focus:border-blue-400
            transition-colors duration-200
            disabled:opacity-50 disabled:cursor-not-allowed
            disabled:bg-slate-100 dark:disabled:bg-slate-900
            resize-vertical
            ${error ? "border-red-500 dark:border-red-600 focus:ring-red-500" : ""}
            ${className}
          `}
          {...props}
        />
        {error && (
          <p className="text-xs text-red-600 dark:text-red-400">{error}</p>
        )}
        {helperText && !error && (
          <p className="text-xs text-slate-500 dark:text-slate-400">{helperText}</p>
        )}
      </div>
    )
  }
)

DarkTextarea.displayName = "DarkTextarea"

export default DarkTextarea
