// src/features/asistencia/components/PracticantesTable.tsx
import * as React from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { RegistroAsistencia } from "../hooks/useAsistenciaReporte"; // Asumiendo que reutilizas el tipo o creas uno nuevo
import { TablePagination } from "@/components/shared/TablePagination";

const PAGE_SIZE = 10;

interface Props {
  registros: RegistroAsistencia[]; // Debe incluir campos como horaEntrada, inicioBreak, finBreak, etc.
  loading: boolean;
}

const iniciales = (nombre: string) =>
  nombre
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");

// ✅ Estilos adaptados al modelo diario (sin tardanzas)
const estadoBadge = (estado: string): string => {
  switch (estado) {
    case "ASISTIÓ":
      return "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20";
    case "EN CURSO":
      return "bg-sky-500/10 text-sky-400 border border-sky-500/20 animate-pulse";
    case "AUSENCIA":
      return "bg-rose-500/10 text-rose-400 border border-rose-500/20";
    default:
      return "bg-slate-500/10 text-slate-400 border border-slate-500/20";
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
    <Card className="shadow-md rounded-xl border border-slate-200 dark:border-white/5 bg-white dark:bg-[#0b1120] overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead className="border-b border-slate-100 bg-slate-50/50 dark:border-white/5 dark:bg-white/2">
            <tr className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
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
          <tbody className="divide-y divide-slate-100 dark:divide-white/5">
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
                  className="group transition-colors hover:bg-slate-50 dark:hover:bg-white/3"
                >
                  {/* NOMBRE */}
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-8 w-8 ring-2 ring-white dark:ring-white/5">
                        {/* ✅ CAMBIO: r.foto por r.foto (si existe) o null */}
                        {r.foto && (
                          <AvatarImage src={r.foto} alt={r.empleadoNombre} />
                        )}
                        <AvatarFallback className="bg-linear-to-br from-[#0061bd]/10 to-[#004a99]/10 text-[10px] font-bold text-[#0061bd] dark:from-[#0061bd]/20 dark:to-[#004a99]/20 dark:text-[#38bdf8]">
                          {/* ✅ CAMBIO: r.nombre por r.empleadoNombre */}
                          {iniciales(r.empleadoNombre)}
                        </AvatarFallback>
                      </Avatar>
                      {/* ✅ CAMBIO: r.nombre por r.empleadoNombre */}
                      <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                        {r.empleadoNombre}
                      </span>
                    </div>
                  </td>

                  {/* ESTADO */}
                  <td className="px-4 py-4 text-center">
                    <Badge
                      variant="outline"
                      className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${estadoBadge(r.estado)}`}
                    >
                      {r.estado}
                    </Badge>
                  </td>

                  {/* ENTRADA */}
                  <td className="px-4 py-4 text-center text-xs font-mono font-medium text-slate-600 dark:text-slate-300">
                    {r.horaEntrada ?? "--:--"}
                  </td>

                  {/* BREAK (Rango) */}
                  <td className="px-4 py-4 text-center text-[10px] font-medium text-slate-500 dark:text-slate-400">
                    {r.inicioBreak && r.finBreak
                      ? `${r.inicioBreak} - ${r.finBreak}`
                      : "--:--"}
                  </td>

                  {/* ALMUERZO (Rango) */}
                  <td className="px-4 py-4 text-center text-[10px] font-medium text-slate-500 dark:text-slate-400">
                    {r.inicioAlmuerzo && r.finAlmuerzo
                      ? `${r.inicioAlmuerzo} - ${r.finAlmuerzo}`
                      : "--:--"}
                  </td>

                  {/* BAÑO (Tiempo acumulado en minutos) */}
                  <td className="px-4 py-4 text-center text-xs font-mono font-medium text-slate-600 dark:text-slate-300">
                    {r.tiempoBanoMin ? fmtHM(r.tiempoBanoMin) : "00:00"}
                  </td>

                  {/* TOTAL TRABAJADO */}
                  <td className="px-4 py-4 text-center text-xs font-black font-mono text-emerald-600 dark:text-emerald-400">
                    {r.minutosTrabajados ? fmtHM(r.minutosTrabajados) : "00:00"}
                  </td>

                  {/* SALIDA */}
                  <td className="px-4 py-4 text-center text-xs font-mono font-medium text-slate-600 dark:text-slate-300">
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
