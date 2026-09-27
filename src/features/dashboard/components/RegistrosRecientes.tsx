// src/features/dashboard/components/RegistrosRecientes.tsx
"use client";
import * as React from "react";
import { Activity, Clock, UserCheck, AlertCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import type { RegistroReciente } from "../services/adminDashboardService";
import { TablePagination } from "@/components/shared/TablePagination";
import { getAvatarUrl } from "@/lib/media";

const PAGE_SIZE = 4;

// ✅ Función de estilos profesional para badges (soporta empleados y practicantes)
function getEstadoStyles(estado: string) {
  switch (estado) {
    case "Puntual":
    case "ASISTIÓ":
      return "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/20";
    case "Tardanza":
      return "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20 hover:bg-amber-500/20";
    case "EN CURSO":
      return "bg-sky-500/10 text-sky-700 dark:text-sky-400 border-sky-500/20 hover:bg-sky-500/20 animate-pulse";
    case "AUSENCIA":
      return "bg-rose-500/10 text-rose-700 dark:text-rose-400 border-rose-500/20";
    default:
      return "bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/20";
  }
}

// ✅ Icono dinámico según el estado
function EstadoIcon({ estado }: { estado: string }) {
  if (estado === "EN CURSO") return <Clock size={12} className="mr-1.5" />;
  if (estado === "Puntual" || estado === "ASISTIÓ")
    return <UserCheck size={12} className="mr-1.5" />;
  return <AlertCircle size={12} className="mr-1.5" />;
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
  const [currentPage, setCurrentPage] = React.useState(1);
  const totalPages = Math.max(1, Math.ceil(registros.length / PAGE_SIZE));
  const pageRegistros = registros.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  React.useEffect(() => {
    setCurrentPage(1);
  }, [registros]);

  return (
    <Card className="lg:col-span-2 border border-slate-200/50 dark:border-white/5 bg-white dark:bg-[#0b1120] shadow-xl rounded-2xl overflow-hidden backdrop-blur-sm">
      <CardHeader className="pb-4 pt-6 px-6 border-b border-slate-100 dark:border-white/5">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-base font-bold text-slate-900 dark:text-white uppercase tracking-widest flex items-center gap-2.5">
              <div className="p-1.5 rounded-lg bg-[#0061bd]/10 dark:bg-[#0061bd]/20">
                <Activity
                  size={18}
                  className="text-[#0061bd] dark:text-[#38bdf8]"
                />
              </div>
              Registros Recientes
            </CardTitle>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-2 ml-10">
              Todos los ingresos detectados hoy
            </p>
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 dark:border-white/5 bg-slate-50/50 dark:bg-white/[0.02]">
                <th className="px-6 py-4 text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider w-[45%]">
                  Empleado
                </th>
                <th className="px-4 py-4 text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider text-center w-[30%]">
                  Estado
                </th>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider text-right w-[25%]">
                  Hora
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-white/5">
              {loading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <tr key={i}>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <Skeleton className="h-9 w-9 rounded-full bg-slate-200 dark:bg-white/10" />
                        <Skeleton className="h-4 w-32 bg-slate-200 dark:bg-white/10" />
                      </div>
                    </td>
                    <td className="px-4 py-4 text-center">
                      <Skeleton className="h-6 w-20 mx-auto rounded-full bg-slate-200 dark:bg-white/10" />
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Skeleton className="h-4 w-12 ml-auto bg-slate-200 dark:bg-white/10" />
                    </td>
                  </tr>
                ))
              ) : registros.length === 0 ? (
                <tr>
                  <td colSpan={3} className="px-6 py-16 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <div className="p-3 rounded-full bg-slate-100 dark:bg-white/5">
                        <Activity
                          size={24}
                          className="text-slate-400 dark:text-slate-500"
                        />
                      </div>
                      <p className="text-sm font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">
                        Sin actividad reciente
                      </p>
                      <p className="text-xs font-medium text-slate-400 dark:text-slate-500 max-w-xs mx-auto">
                        Los registros de entrada aparecerán aquí en tiempo real.
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                pageRegistros.map((r, i) => (
                  <tr
                    key={`${r.id}-${r.hora}-${i}`}
                    className="group hover:bg-slate-50 dark:hover:bg-white/[0.03] transition-all duration-200"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3.5">
                        <Avatar className="h-9 w-9 ring-2 ring-white dark:ring-white/5 shadow-sm transition-transform group-hover:scale-105">
                          {getAvatarUrl(r.foto) && (
                            <AvatarImage src={getAvatarUrl(r.foto)!} alt={r.nombre} />
                          )}
                          <AvatarFallback className="text-[11px] font-bold bg-gradient-to-br from-[#004a99]/10 to-[#0061bd]/10 dark:from-[#0061bd]/20 dark:to-[#004a99]/20 text-[#0061bd] dark:text-[#38bdf8]">
                            {iniciales(r.nombre)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex flex-col">
                          <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 leading-tight">
                            {r.nombre}
                          </p>
                          <span className="text-[10px] font-medium text-slate-400 dark:text-slate-500 mt-0.5">
                            {r.tipoEmpleado === "Practicante"
                              ? "Practicante"
                              : "Empleado"}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-center">
                      <Badge
                        variant="outline"
                        className={`inline-flex items-center justify-center text-[10px] font-bold border rounded-full px-3 py-1 uppercase tracking-wide transition-colors ${getEstadoStyles(r.estado)}`}
                      >
                        <EstadoIcon estado={r.estado} />
                        {r.estado}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <span className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-slate-600 dark:text-slate-300 tabular-nums bg-slate-100 dark:bg-white/5 px-2.5 py-1 rounded-md border border-slate-200 dark:border-white/5">
                        {r.hora ?? "--:--"}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <TablePagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={registros.length}
          pageSize={PAGE_SIZE}
          onPageChange={setCurrentPage}
        />
      </CardContent>
    </Card>
  );
});
