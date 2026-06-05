import * as React from "react";
import { Users, Clock, XCircle } from "lucide-react";
import { Card } from "@/components/ui/card";

import { MetricCardData } from "@/types/estadisticas.types";

interface Props {
  metrics: Array<Partial<MetricCardData> & { t: string; v: string }>;
}

export function EstadisticasKpis({ metrics }: Props) {
  const iconMap: Record<string, React.ReactNode> = {
    "ASISTENCIAS": <Users size={20} className="text-blue-500/80" />,
    "TARDANZAS": <Clock size={20} className="text-amber-500/80" />,
    "FALTAS": <XCircle size={20} className="text-red-500/80" />,
    "T. TARDANZA": <Clock size={20} className="text-cyan-500/80" />,
    "T. BAÑO": <Users size={20} className="text-purple-500/80" />,
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-5 gap-3">
      {metrics.map((s, idx) => (
        <Card
          key={idx}
          className="border border-slate-200 dark:border-slate-700 shadow-md dark:shadow-lg rounded-xl p-4 bg-white dark:bg-slate-900 flex flex-col justify-between transition-all hover:shadow-lg dark:hover:shadow-xl"
        >
          <span className="text-[10px] xl:text-xs font-semibold text-slate-500 dark:text-slate-300 uppercase tracking-wider mb-2">
            {s.t}
          </span>
          <div className="flex items-center justify-between w-full">
            <span className="text-2xl xl:text-3xl font-bold text-slate-900 dark:text-white leading-none tracking-tighter">
              {s.v}
            </span>
            <div className="p-2 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex-shrink-0">
              {iconMap[s.t] || <Users size={20} />}
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}
