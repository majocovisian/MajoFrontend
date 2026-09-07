// src/features/dashboard/components/RegistrosRecientes.tsx
"use client";
import * as React from "react";
import { Activity } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import type { RegistroReciente } from "../services/adminDashboardService";

function estadoBadge(estado: string) {
  if (estado === "Puntual")
    return "bg-emerald-100/70 text-emerald-700 border-emerald-200";
  if (estado === "Tardanza")
    return "bg-amber-100/70 text-amber-700 border-amber-200";
  return "bg-rose-100/70 text-rose-700 border-rose-200";
}

const iniciales = (nombre: string) =>
  nombre
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");

interface Props {
  registros: RegistroReciente[];
  loading?: boolean;
}

export const RegistrosRecientes = React.memo(function RegistrosRecientes({
  registros,
  loading = false,
}: Props) {
  return (
    <Card className="lg:col-span-2 border-none shadow-xl rounded-md overflow-hidden">
      <CardHeader className="pb-3 pt-6 px-6">
        <div>
          <CardTitle className="text-lg font-bold text-slate-800 dark:text-slate-200 uppercase tracking-tight flex items-center gap-2">
            <Activity size={20} className="text-[#0061bd] dark:text-blue-300" />
            Registros Recientes
          </CardTitle>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold mt-1">
            Últimos ingresos del día
          </p>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <table className="w-full">
          <thead className="bg-slate-50/80 border-y border-slate-100">
            <tr className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              <th className="px-6 py-3 text-left">Empleado</th>
              <th className="px-4 py-3 text-center">Estado</th>
              <th className="px-6 py-3 pr-8 text-right">Hora</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {loading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <tr key={i}>
                  <td className="px-6 py-3">
                    <div className="flex items-center gap-3">
                      <Skeleton className="h-8 w-8 rounded-full" />
                      <Skeleton className="h-4 w-32" />
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <Skeleton className="h-5 w-16 mx-auto rounded-full" />
                  </td>
                  <td className="px-6 py-3 pr-8">
                    <Skeleton className="h-4 w-16 ml-auto" />
                  </td>
                </tr>
              ))
            ) : registros.length === 0 ? (
              <tr>
                <td colSpan={3} className="px-6 py-14 text-center">
                  <div className="flex flex-col items-center gap-2">
                    <Activity size={30} className="text-slate-300" />
                    <p className="text-sm font-black uppercase tracking-widest text-slate-400">
                      No hay registros por el momento
                    </p>
                    <p className="text-xs font-medium text-slate-400/80">
                      Cuando los empleados marquen su ingreso, aparecerán aquí.
                    </p>
                  </div>
                </td>
              </tr>
            ) : (
              registros.map((r, i) => (
                <tr
                  key={`${r.id}-${r.hora}-${i}`}
                  className="hover:bg-slate-50/80 transition-colors group"
                >
                  <td className="px-6 py-3">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-8 w-8 border border-slate-100 shadow-sm">
                        {r.foto && <AvatarImage src={r.foto} alt={r.nombre} />}
                        <AvatarFallback className="text-xs font-bold bg-gradient-to-br from-[#004a99]/10 to-[#0061bd]/10 text-[#004a99]">
                          {iniciales(r.nombre)}
                        </AvatarFallback>
                      </Avatar>
                      <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                        {r.nombre}
                      </p>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <Badge
                      className={`text-[10px] font-bold border rounded-full px-3 py-0.5 uppercase tracking-wide ${estadoBadge(r.estado)}`}
                    >
                      {r.estado}
                    </Badge>
                  </td>
                  <td className="px-6 py-3 pr-8 text-right text-xs font-semibold text-slate-600 dark:text-slate-400 tabular-nums">
                    {r.hora ?? "--:--"}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </CardContent>
    </Card>
  );
}); 