import * as React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowUpRight, ArrowDownRight } from "lucide-react";

export interface KpiItem {
  title: string;
  value: string | number;
  icon: any;
  color?: string;
  bg?: string;
  iconBg?: string;
  trend?: string;
  trendUp?: boolean;
}

interface ComisionKpisProps {
  data: KpiItem[];
}

export const ComisionKpis = React.memo(function ComisionKpis({ data }: ComisionKpisProps) {
  return (
    <>
      {data.map((kpi, index) => {
        const IconComponent = kpi.icon;
        const iconBgClass = kpi.bg || kpi.iconBg || "bg-blue-50 dark:bg-blue-500/15";
        const iconColorClass = kpi.color || "text-blue-600 dark:text-blue-300";

        return (
          <Card
            key={index}
            className="group rounded-md border-none bg-white shadow-lg transition-all hover:-translate-y-0.5 hover:shadow-xl dark:bg-[#0b1120]"
          >
            <CardContent className="p-5 text-left">
              <div className="flex justify-between items-start mb-3">
                <span className="text-xs md:text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider leading-none">
                  {kpi.title}
                </span>
                <div
                  className={`p-2 rounded-xl ${iconBgClass} transition-transform group-hover:scale-110 flex items-center justify-center shrink-0`}
                >
                  {React.isValidElement(kpi.icon) ? (
                    React.cloneElement(kpi.icon as React.ReactElement<any>, {
                      size: (kpi.icon as React.ReactElement<any>).props.size || 16,
                      className: `${(kpi.icon as React.ReactElement<any>).props.className || ""} ${iconColorClass}`.trim(),
                    })
                  ) : typeof IconComponent === "function" || typeof IconComponent === "object" ? (
                    <IconComponent size={16} className={iconColorClass} />
                  ) : null}
                </div>
              </div>
              <p className="text-4xl font-black text-slate-800 dark:text-slate-200 tracking-tighter leading-none mb-2">
                {kpi.value}
              </p>
              {kpi.trend && (
                <div
                  className={`flex items-center gap-1 text-[10px] font-black uppercase ${
                    kpi.trendUp ? "text-emerald-500" : "text-rose-500"
                  }`}
                >
                  {kpi.trendUp ? (
                    <ArrowUpRight size={12} />
                  ) : (
                    <ArrowDownRight size={12} />
                  )}
                  {kpi.trend}
                </div>
              )}
            </CardContent>
          </Card>
        );
      })}
    </>
  );
});