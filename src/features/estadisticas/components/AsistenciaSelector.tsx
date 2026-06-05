import * as React from "react";
import { cn } from "@/lib/utils";
import { Clock, FileText, LucideIcon } from "lucide-react";

interface RadioOptionProps {
  label: string;
  description: string;
  icon: LucideIcon;
  isSelected: boolean;
  onClick: () => void;
}

function RadioOption({ label, description, icon: Icon, isSelected, onClick }: RadioOptionProps) {
  return (
    <label className="relative cursor-pointer" onClick={onClick}>
      <input type="radio" checked={isSelected} className="peer sr-only" readOnly />
      <div className={cn(
        "p-4 rounded-xl flex items-center gap-3 border-2 transition-all duration-200",
        "border-slate-100 dark:border-slate-700 bg-white dark:bg-slate-800",
        isSelected && "border-blue-600 dark:border-blue-500 ring-4 ring-blue-50 dark:ring-blue-900/20"
      )}>
        <div className={cn("p-2 rounded-lg bg-slate-100 dark:bg-slate-700", isSelected ? "text-blue-600" : "text-slate-400")}>
          <Icon className="w-5 h-5" />
        </div>
        <div>
          <p className="font-bold text-sm text-slate-800 dark:text-slate-200">{label}</p>
          <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-tight">{description}</p>
        </div>
      </div>
    </label>
  );
}

interface Props {
  value: "editar" | "justificar" | null;
  onChange: (val: "editar" | "justificar") => void;
}

export function AsistenciaSelector({ value, onChange }: Props) {
  return (
    <div className="grid grid-cols-2 gap-3 py-2">
      <RadioOption
        label="Editar Horario"
        description="Ajustar la hora de entrada marcada"
        icon={Clock}
        isSelected={value === "editar"}
        onClick={() => onChange("editar")}
      />
      <RadioOption
        label="Subir Justificación"
        description="Adjuntar documento o motivo de falta"
        icon={FileText}
        isSelected={value === "justificar"}
        onClick={() => onChange("justificar")}
      />
    </div>
  );
}