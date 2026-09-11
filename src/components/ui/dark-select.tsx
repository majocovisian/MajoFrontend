import React from "react"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

interface DarkSelectProps {
  label?: string
  placeholder?: string
  error?: string
  helperText?: string
  options: Array<{ value: string; label: string }>
  onValueChange: (value: string) => void
  value: string
  containerClassName?: string
  disabled?: boolean
}

/**
 * Componente Select con soporte automático para Dark Mode
 * Utiliza shadcn/ui Select component con estilos oscuros
 * 
 * Características:
 * - Fondo oscuro en modo dark
 * - Texto blanco en modo dark
 * - Opciones visibles en modo dark
 * - Bordes consistentes
 * 
 * Uso:
 * <DarkSelect
 *   label="Seleccione una opción"
 *   placeholder="Escoja..."
 *   options={[
 *     { value: "opt1", label: "Opción 1" },
 *     { value: "opt2", label: "Opción 2" },
 *   ]}
 *   onValueChange={handleChange}
 *   value={selectedValue}
 * />
 */
export const DarkSelect: React.FC<DarkSelectProps> = ({
  label,
  placeholder = "Seleccione...",
  error,
  helperText,
  options,
  onValueChange,
  value,
  containerClassName = "",
  disabled = false,
}) => {
  // Map empty string values to a special non-empty token because Radix SelectItem throws on empty string value
  const mappedOptions = options.map((opt) => ({
    ...opt,
    value: opt.value === "" ? "__EMPTY_VALUE__" : opt.value,
  }))

  const selectValue = (!value || value === "") ? "__EMPTY_VALUE__" : value

  const handleValueChange = (val: string) => {
    onValueChange(val === "__EMPTY_VALUE__" ? "" : val)
  }

  return (
    <div className={`w-full space-y-1.5 ${containerClassName}`}>
      {label && (
        <label className="text-sm font-semibold text-slate-700 dark:text-slate-200 block">
          {label}
        </label>
      )}
      <Select onValueChange={handleValueChange} value={selectValue} disabled={disabled}>
        <SelectTrigger
          className={`
            w-full
            bg-slate-50 dark:bg-slate-800
            text-slate-900 dark:text-white
            border border-slate-200 dark:border-slate-700
            placeholder:text-slate-500 dark:placeholder:text-slate-400
            focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400
            transition-colors duration-200
            disabled:opacity-50 disabled:cursor-not-allowed
            ${error ? "border-red-500 dark:border-red-600" : ""}
          `}
        >
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent className="bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700">
          {mappedOptions.map((option) => (
            <SelectItem
              key={option.value}
              value={option.value}
              className="bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white hover:bg-slate-100 dark:hover:bg-slate-700 focus:bg-slate-100 dark:focus:bg-slate-700"
            >
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {error && (
        <p className="text-xs text-red-600 dark:text-red-400">{error}</p>
      )}
      {helperText && !error && (
        <p className="text-xs text-slate-500 dark:text-slate-400">{helperText}</p>
      )}
    </div>
  )
}

export default DarkSelect
