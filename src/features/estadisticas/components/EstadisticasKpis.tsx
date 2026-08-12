import * as React from "react";
import {
  Users,
  Clock,
  XCircle,
  CheckCircle2,
  FileText,
  Timer,
  Coffee,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import type { MetricCardData } from "@/types/estadisticas.types";

interface Props {
  metrics: MetricCardData[];
  formatMinutesToHHMM?: (mins: number) => string;
}

// Configuracion visual por titulo de KPI: icono + colores (una sola linea por entrada, tecnico)
const CONFIG: Record<string, { icon: React.ReactNode; bgIcon: string }> = {
  ASISTENCIAS: {
    icon: <Users size={20} className="text-blue-500/80" />,
    bgIcon:
      "bg-blue-50 dark:bg-blue-900/20 border-blue-100 dark:border-blue-800",
  },
  PUNTUAL: {
    icon: <CheckCircle2 size={20} className="text-green-500/80" />,
    bgIcon:
      "bg-green-50 dark:bg-green-900/20 border-green-100 dark:border-green-800",
  },
  TARDANZAS: {
    icon: <Clock size={20} className="text-amber-500/80" />,
    bgIcon:
      "bg-amber-50 dark:bg-amber-900/20 border-amber-100 dark:border-amber-800",
  },
  FALTAS: {
    icon: <XCircle size={20} className="text-red-500/80" />,
    bgIcon: "bg-red-50 dark:bg-red-900/20 border-red-100 dark:border-red-800",
  },
  JUSTIFICACIONES: {
    icon: <FileText size={20} className="text-purple-500/80" />,
    bgIcon:
      "bg-purple-50 dark:bg-purple-900/20 border-purple-100 dark:border-purple-800",
  },
  "T. TARDANZA": {
    icon: <Timer size={20} className="text-cyan-500/80" />,
    bgIcon:
      "bg-cyan-50 dark:bg-cyan-900/20 border-cyan-100 dark:border-cyan-800",
  },
  "T. BAÑO": {
    icon: <Coffee size={20} className="text-pink-500/80" />,
    bgIcon:
      "bg-pink-50 dark:bg-pink-900/20 border-pink-100 dark:border-pink-800",
  },
};

// Configuracion por defecto para KPIs desconocidos (evita romper si el backend agrega uno nuevo)
const DEFAULT_CFG = {
  icon: <Clock size={20} className="text-slate-400/80" />,
  bgIcon:
    "bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700",
};

export function EstadisticasKpis({ metrics }: Props) {
  if (!metrics || metrics.length === 0) return null;

  return (
    // Grid responsivo: 2 cols en movil, 4 en tablet, 7 en desktop grande
    <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-7 gap-3">
      {metrics.map((m, idx) => {
        const cfg = CONFIG[m.t] ?? DEFAULT_CFG;
        return (
          <Card
            key={idx}
            className="border border-slate-200 dark:border-slate-700 shadow-md dark:shadow-lg rounded-xl p-4 bg-white dark:bg-slate-900 flex flex-col justify-between transition-all hover:shadow-lg dark:hover:shadow-xl min-h-25"
          >
            <span className="text-[9px] xl:text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2 truncate">
              {m.t}
            </span>
            <div className="flex items-center justify-between w-full mt-auto">
              <span className="text-xl xl:text-2xl font-black text-slate-900 dark:text-white leading-none tracking-tighter">
                {m.v}
              </span>
              <div
                className={`p-1.5 rounded-full border shrink-0 ${cfg.bgIcon}`}
              >
                {cfg.icon}
              </div>
            </div>
          </Card>
        );
      })}
    </div>
  );
}
