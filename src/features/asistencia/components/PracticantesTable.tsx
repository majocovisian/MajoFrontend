import * as React from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { RegistroAsistencia } from "../hooks/useAsistenciaReporte";
import { TablePagination } from "@/components/shared/TablePagination";

const PAGE_SIZE = 10;

interface Props {
  registros: RegistroAsistencia[];
  loading: boolean;
}

const iniciales = (nombre: string) =>
  nombre
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");

const estadoBadge = (
  estado: string,
): { bg: string; text: string; pulse?: boolean } => {
  switch (estado) {
    case "ASISTIÓ":
      return { bg: "#22c55e", text: "#ffffff" };
    case "EN CURSO":
      return { bg: "#3b82f6", text: "#ffffff", pulse: true };
    case "AUSENCIA":
      return { bg: "#ef4444", text: "#ffffff" };
    default:
      return { bg: "#94a3b8", text: "#ffffff" };
  }
};

const fmtHM = (min: number) => {
  const h = Math.floor(min / 60)
    .toString()
    .padStart(2, "0");
  const m = (min % 60).toString().padStart(2, "0");
  return `${h}:${m}`;
};

export function PracticantesTable({ registros, loading }: Props) {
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
    <Card className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead className="border-b border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800/50">
            <tr className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest">
              <th className="px-6 py-4 w-[30%]">PRACTICANTE</th>
              <th className="px-4 py-4 text-center w-[15%]">ESTADO</th>
              <th className="px-4 py-4 text-center w-[10%]">ENTRADA</th>
              <th className="px-4 py-4 text-center w-[12%]">BREAK</th>
              <th className="px-4 py-4 text-center w-[12%]">ALMUERZO</th>
              <th className="px-4 py-4 text-center w-[10%]">BAÑO (USADO)</th>
              <th className="px-4 py-4 text-center w-[10%]">TRABAJADO</th>
              <th className="px-4 py-4 text-center w-[10%]">SALIDA</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {loading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <tr key={i}>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-full bg-slate-200 dark:bg-white/10 animate-pulse" />
                      <div className="h-4 w-32 bg-slate-200 dark:bg-white/10 animate-pulse rounded" />
                    </div>
                  </td>
                  <td colSpan={7} className="px-4 py-4">
                    <div className="h-4 w-full bg-slate-100 dark:bg-white/5 animate-pulse rounded" />
                  </td>
                </tr>
              ))
            ) : registros.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-6 py-12 text-center">
                  <p className="text-sm font-bold text-slate-400 dark:text-slate-500">
                    No hay practicantes registrados hoy.
                  </p>
                </td>
              </tr>
            ) : (
              pageRegistros.map((r, i) => (
                <tr
                  key={r.id || i}
                  className="group transition-colors hover:bg-[#004a99]/3 dark:hover:bg-slate-800/50"
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-8 w-8 ring-2 ring-white dark:ring-white/5">
                        {r.foto && (
                          <AvatarImage src={r.foto} alt={r.empleadoNombre} />
                        )}
                        <AvatarFallback className="bg-linear-to-br from-[#0061bd]/10 to-[#004a99]/10 text-[10px] font-black text-[#0061bd] dark:from-[#0061bd]/20 dark:to-[#004a99]/20 dark:text-[#5C9DFF]">
                          {iniciales(r.empleadoNombre)}
                        </AvatarFallback>
                      </Avatar>
                      <span className="text-xs font-black text-slate-900 dark:text-white">
                        {r.empleadoNombre}
                      </span>
                    </div>
                  </td>

                  <td className="px-4 py-4 text-center">
                    <Badge
                      style={{
                        backgroundColor: estadoBadge(r.estado).bg,
                        color: estadoBadge(r.estado).text,
                      }}
                      className={`rounded-full border-none px-3 py-1 text-[10px] font-black uppercase tracking-wider ${estadoBadge(r.estado).pulse ? "animate-pulse" : ""}`}
                    >
                      {r.estado}
                    </Badge>
                  </td>

                  <td className="px-4 py-4 text-center text-xs font-black text-slate-900 dark:text-white tabular-nums">
                    {r.horaEntrada ?? "--:--"}
                  </td>

                  <td className="px-4 py-4 text-center text-[10px] font-bold text-slate-400 dark:text-slate-500 tabular-nums">
                    {r.inicioBreak && r.finBreak
                      ? `${r.inicioBreak} - ${r.finBreak}`
                      : "--:--"}
                  </td>

                  <td className="px-4 py-4 text-center text-[10px] font-bold text-slate-400 dark:text-slate-500 tabular-nums">
                    {r.inicioAlmuerzo && r.finAlmuerzo
                      ? `${r.inicioAlmuerzo} - ${r.finAlmuerzo}`
                      : "--:--"}
                  </td>

                  <td className="px-4 py-4 text-center text-xs font-bold text-slate-400 dark:text-slate-500 tabular-nums">
                    {r.tiempoBanoMin ? fmtHM(r.tiempoBanoMin) : "00:00"}
                  </td>

                  <td className="px-4 py-4 text-center text-xs font-black text-emerald-600 dark:text-emerald-400 tabular-nums">
                    {r.minutosTrabajados ? fmtHM(r.minutosTrabajados) : "00:00"}
                  </td>

                  <td className="px-4 py-4 text-center text-xs font-black text-slate-900 dark:text-white tabular-nums">
                    {r.horaSalida ?? "--:--"}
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
    </Card>
  );
}
