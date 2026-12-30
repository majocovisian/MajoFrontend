import { textoSobre } from "@/features/bases/lib/coloresEstado";
import { cn } from "@/lib/utils";

type SelectColorProps = {
  value: string;
  onChange: (value: string) => void;
  opciones: { value: string; label: string }[];
  etiqueta: string;
  color?: string;
  vacio?: string;
  className?: string;
};

export function SelectColor({ value, onChange, opciones, etiqueta, color, vacio, className }: SelectColorProps) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      aria-label={etiqueta}
      style={color ? { backgroundColor: color, borderColor: color, color: textoSobre(color) } : undefined}
      className={cn(
        "h-8 cursor-pointer rounded-md border px-2 text-[10px] font-black uppercase focus:outline-none focus:ring-2 focus:ring-[#0061bd]",
        !color && "border-slate-200 bg-slate-100 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300",
        className,
      )}
    >
      {vacio && (
        <option value="" className="bg-white text-slate-700">
          {vacio}
        </option>
      )}
      {opciones.map((opcion) => (
        <option key={opcion.value} value={opcion.value} className="bg-white text-slate-700">
          {opcion.label}
        </option>
      ))}
    </select>
  );
}
