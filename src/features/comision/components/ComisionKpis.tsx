import * as React from "react";
import { Card, CardContent } from "@/components/ui/card";

const TONES = {
  blue: "bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-300",
  amber: "bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-300",
  emerald:
    "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300",
  rose: "bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-300",
} as const;

export type KpiTone = keyof typeof TONES;

interface KpiItem {
  title: string;
  value: string;
  icon: React.JSX.Element;
  tone: KpiTone;
}

interface ComisionKpisProps {
  data: KpiItem[];
}

// Mismo diseño que las cards del dashboard, sin la mini estadística.
export const ComisionKpis = React.memo(function ComisionKpis({ data }: ComisionKpisProps) {
  return (
    <>
      {data.map((kpi, index) => (
        <Card
          key={index}
          className="group rounded-md border-none bg-white shadow-lg transition-all hover:-translate-y-0.5 hover:shadow-xl dark:bg-[#0b1120]"
        >
          <CardContent className="p-5">
            <div className="mb-3 flex items-start justify-between">
              <span className="text-sm font-semibold uppercase leading-none tracking-wider text-slate-500 dark:text-slate-400">
                {kpi.title}
              </span>
              <div
                className={`rounded-xl p-2 transition-transform group-hover:scale-110 ${TONES[kpi.tone]}`}
              >
                {kpi.icon}
              </div>
            </div>
            <p className="text-4xl font-black leading-none tracking-tighter text-slate-800 dark:text-slate-200">
              {kpi.value}
            </p>
          </CardContent>
        </Card>
      ))}
    </>
  );
});
