import * as React from "react";
import { Card } from "@/components/ui/card";

interface KpiItem {
  title: string;
  value: string;
  icon: React.JSX.Element;
  iconBg: string;
}

interface ComisionKpisProps {
  data: KpiItem[];
}

export const ComisionKpis = React.memo(function ComisionKpis({ data }: ComisionKpisProps) {
  return (
    <>
      {data.map((kpi, index) => (
        <Card
          key={index}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 flex flex-col items-center justify-center gap-3 shadow-sm min-h-35 w-full"
        >
          <div className="flex flex-col text-center justify-center gap-1">
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
              {kpi.title}
            </span>
            <span className="text-3xl font-black leading-none text-slate-950 dark:text-white">
              {kpi.value}
            </span>
          </div>
          <div
            className={`${kpi.iconBg} text-white flex items-center justify-center w-12 h-12 rounded-xl shadow-sm shrink-0`}
          >
            {kpi.icon}
          </div>
        </Card>
      ))}
    </>
  );
});