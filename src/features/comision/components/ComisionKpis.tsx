import * as React from "react";
import { Card } from "@/components/ui/card";

// Estructura de cada card KPI que se pasa como dato.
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

// Componente presentacional que renderiza las cards de estadísticas.
// Recibe un array de KPIs y los muestra en un grid responsivo.
export function ComisionKpis({ data }: ComisionKpisProps) {
  return (
    <>
      {data.map((kpi, index) => (
        <Card
          key={index}
          className={`bg-white/95 backdrop-blur-sm border border-gray-100/50 ${kpi.bg} ${kpi.textColor} rounded-2xl p-5 flex flex-col items-center justify-center gap-3 shadow-md min-h-35 w-full transition-all duration-300 ease-in-out hover:shadow-xl hover:-translate-y-1`}
        >
          {/* Título y valor numérico de la métrica */}
          <div className="flex flex-col text-center justify-center gap-1">
            <span className="text-xs font-bold uppercase tracking-wider opacity-70">
              {kpi.title}
            </span>
            <span className="text-2xl font-black tracking-tight">
              {kpi.value}
            </span>
          </div>

          {/* Ícono con fondo de color dentro de un contenedor redondeado */}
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
