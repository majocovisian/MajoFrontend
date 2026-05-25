import * as React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { FileSignature, CheckCircle, Percent, ShoppingCart } from "lucide-react";

interface KpiData {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  bg: string;
  textColor: string;
  iconBg: string;
}

interface Props {
  data: KpiData[];
}

export function ComisionKpis({ data }: Props) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {data.map((metric, i) => (
        <Card key={i} className={`${metric.bg} border-none shadow-md rounded-2xl overflow-hidden`}>
          <CardContent className="p-6 flex items-center gap-4 h-full">
            <div className={`${metric.iconBg} p-3 rounded-xl text-white shadow-sm`}>
              {metric.icon}
            </div>
            <div className="text-left">
              <p className={`text-sm font-semibold ${metric.textColor}`}>{metric.title}</p>
              <p className={`text-3xl font-black ${metric.textColor}`}>{metric.value}</p>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
