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
          className="bg-white dark:bg-slate-800 border border-gray-100 dark:border-slate-700 rounded-2xl p-5 flex flex-col items-center justify-center gap-3 shadow-md min-h-35 w-full transition-all duration-300 ease-in-out hover:shadow-xl hover:-translate-y-1"
        >
          <div className="flex flex-col text-center justify-center gap-1">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-slate-400">
              {kpi.title}
            </span>
            <span className="text-2xl font-black tracking-tight text-gray-900 dark:text-white">
              {kpi.value}
            </span>
          </div>
          <div
            className={`${kpi.iconBg} text-white flex items-center justify-center w-12 h-12 rounded-xl shadow-md shrink-0 transition-transform duration-300 hover:scale-110`}
          >
            {kpi.icon}
          </div>
        </Card>
      ))}
    </>
  );
});