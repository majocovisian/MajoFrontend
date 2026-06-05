import * as React from "react";
import { Card } from "@/components/ui/card";

interface KpiItem {
  title: string;
  value: string;
  icon: React.JSX.Element;
  bg: string;
  textColor: string;
  iconBg: string;
}

interface ComisionKpisProps {
  data: KpiItem[];
}

export function ComisionKpis({ data }: ComisionKpisProps) {
  return (
    <>
      {data.map((kpi, index) => (
        <Card
          key={index}
          className={`bg-white/95 backdrop-blur-sm border border-gray-100/50 ${kpi.bg} ${kpi.textColor} rounded-2xl p-5 flex flex-col items-center justify-center gap-3 shadow-md min-h-[140px] w-full transition-all duration-300 ease-in-out hover:shadow-xl hover:-translate-y-1`}
        >
          <div className="flex flex-col text-center justify-center gap-1">
            <span className="text-xs font-bold uppercase tracking-wider opacity-70">
              {kpi.title}
            </span>
            <span className="text-2xl font-black tracking-tight">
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
}