import * as React from "react";
import { Search, Filter, Gem, Trophy, Zap } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { EntradaRanking, TipoRanking } from "@/types/ranking.types";
import { getInitials } from "@/lib/media";
import { TablePagination } from "@/components/shared/TablePagination";

const PAGE_SIZE = 10;

interface Props {
  data: EntradaRanking[];
  tipo: TipoRanking;
}

export const RankingTable = React.memo(function RankingTable({ data, tipo }: Props) {
  const [search, setSearch] = React.useState("");
  const [areaFilter, setAreaFilter] = React.useState("todas");
  const [currentPage, setCurrentPage] = React.useState(1);

  // ✅ Al cambiar de pestaña (Asistencia ↔ Ventas), reiniciar los filtros
  React.useEffect(() => {
    setAreaFilter("todas");
    setSearch("");
    setCurrentPage(1);
  }, [tipo]);

  // ✅ Lista de opciones para el desplegable de filtro según la sección/tab
  const areas = React.useMemo(() => {
    const rawAreas = Array.from(new Set(data.map((d) => d.area).filter(Boolean)));

    if (tipo === "ventas") {
      // En sección Ventas, en el select SOLO deben figurar "Asesor" y "Asesor Vodafone"
      const allowed = ["Asesor", "Asesor Vodafone"];
      const matched = rawAreas.filter((a) =>
        allowed.some((c) => c.toLowerCase() === a.trim().toLowerCase())
      );
      const combined = Array.from(new Set([...allowed, ...matched])).filter((c) =>
        allowed.some((allowedItem) => allowedItem.toLowerCase() === c.trim().toLowerCase())
      );
      return ["todas", ...combined];
    }

    // En sección Asistencia, salen TODOS los tipos de cargos
    return ["todas", ...rawAreas];
  }, [data, tipo]);

  const filtered = React.useMemo(() => {
    const term = search.toLowerCase();
    return data.filter((item) => {
      // En sección Ventas, incluir los que tengan cargo/área de asesor
      if (tipo === "ventas") {
        const areaNorm = (item.area || item.tipoEmpleado || "").trim().toLowerCase();
        const isSalesAdvisor = areaNorm.includes("asesor");
        if (!isSalesAdvisor) return false;
      }

      const matchSearch = [item.nombre, item.cargo, item.area, item.tipoEmpleado]
        .join(" ")
        .toLowerCase()
        .includes(term);

      const matchArea =
        areaFilter === "todas" ||
        item.area.trim().toLowerCase() === areaFilter.trim().toLowerCase();

      return matchSearch && matchArea;
    });
  }, [data, search, areaFilter, tipo]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageFiltered = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  React.useEffect(() => {
    setCurrentPage(1);
  }, [filtered]);

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <Input
            placeholder="Buscar por nombre, rol o tipo de empleado..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="h-11 rounded-md border-slate-200 bg-white pl-11 text-[13px] font-medium shadow-sm placeholder:text-slate-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          />
        </div>
        <Select value={areaFilter} onValueChange={setAreaFilter}>
          <SelectTrigger className="h-11 w-full rounded-md border-slate-200 bg-white text-[10px] font-black uppercase shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 sm:w-[220px]">
            <Filter size={12} className="mr-1 text-slate-400" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="rounded-xl border border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-slate-900">
            {areas.map(a => (
              <SelectItem key={a} value={a} className="text-[11px] font-bold uppercase">
                {a === "todas" ? "Todos los Tipos de Empleado" : a}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

          <Card className="overflow-hidden rounded-md border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900">
        <table className="w-full">
          <thead className="border-b border-slate-100 bg-slate-50/80 dark:border-slate-700 dark:bg-slate-800/70">
            <tr className="text-[11px] font-black text-slate-500 dark:text-slate-300 uppercase tracking-tight">
              <th className="px-4 py-3 text-center w-12">#</th>
              <th className="px-3 py-3 text-left">Nombre</th>
              <th className="px-3 py-3 text-left hidden lg:table-cell">Rol</th>
              <th className="px-3 py-3 text-center">{tipo === "ventas" ? "Ventas" : "Asistencia"}</th>
              <th className="px-3 py-3 text-center hidden md:table-cell">Tipo de Empleado</th>
              <th className="px-4 py-3 text-right hidden sm:table-cell">Progreso</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-8 text-center text-[11px] font-bold text-slate-400 uppercase">
                  No se encontraron resultados
                </td>
              </tr>
            ) : pageFiltered.map((item) => (
              <tr
                key={`${item.pos}-${item.nombre}`}
                className={`group text-left transition-all hover:bg-slate-100/70 dark:hover:bg-slate-800/80 ${
                  item.pos === 1
                    ? "bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-transparent border-l-4 border-l-amber-400 dark:from-amber-400/15 dark:via-amber-400/5"
                    : item.pos === 2
                    ? "bg-gradient-to-r from-slate-400/10 via-slate-400/5 to-transparent border-l-4 border-l-slate-400 dark:from-slate-400/15 dark:via-slate-400/5"
                    : item.pos === 3
                    ? "bg-gradient-to-r from-amber-700/10 via-amber-700/5 to-transparent border-l-4 border-l-amber-700 dark:from-amber-700/15 dark:via-amber-700/5"
                    : ""
                }`}
              >
                <td className="px-4 py-3 text-center">
                  <div className={`h-7 w-7 rounded-xl mx-auto flex items-center justify-center font-black text-[11px] shadow-sm transition-transform group-hover:scale-110
                    ${item.pos === 1 
                      ? "bg-gradient-to-br from-amber-400 to-yellow-500 text-slate-950 font-black shadow-amber-400/30 shadow-md" 
                      : item.pos === 2 
                      ? "bg-gradient-to-br from-slate-200 to-slate-400 text-slate-900 font-black shadow-slate-400/30 shadow-md" 
                      : item.pos === 3 
                      ? "bg-gradient-to-br from-amber-700 to-amber-900 text-amber-100 font-black shadow-amber-900/30 shadow-md" 
                      : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"}`}>
                    {item.pos}
                  </div>
                </td>
                <td className="px-3 py-3">
                  <div className="flex items-center gap-2.5">
                    <Avatar className="h-8 w-8 border border-slate-100 dark:border-slate-700">
                      {item.avatarUrl ? (
                        <AvatarImage src={item.avatarUrl} alt={item.nombre} className="object-cover" />
                      ) : null}
                      <AvatarFallback className="text-[10px] font-black bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-300">
                        {item.avatar || getInitials(item.nombre)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="block truncate text-[13px] font-black text-slate-900 tracking-tight dark:text-white">{item.nombre}</span>
                        {tipo === "asistencia" && item.rachaBadge === "diamante" && (
                          <Badge className="bg-cyan-500/10 text-cyan-600 border border-cyan-400/30 text-[9px] font-black px-1.5 py-0 dark:bg-cyan-950/40 dark:text-cyan-300 flex items-center gap-1">
                            <Gem size={10} /> Diamante
                          </Badge>
                        )}
                        {tipo === "asistencia" && item.rachaBadge === "oro" && (
                          <Badge className="bg-amber-500/10 text-amber-600 border border-amber-400/30 text-[9px] font-black px-1.5 py-0 dark:bg-amber-950/40 dark:text-amber-300 flex items-center gap-1">
                            <Trophy size={10} /> Oro
                          </Badge>
                        )}
                        {tipo === "asistencia" && item.rachaBadge === "plata" && (
                          <Badge className="bg-slate-500/10 text-slate-600 border border-slate-400/30 text-[9px] font-black px-1.5 py-0 dark:bg-slate-800 dark:text-slate-300 flex items-center gap-1">
                            <Zap size={10} /> Plata
                          </Badge>
                        )}
                      </div>
                      <span className="mt-0.5 block truncate text-[10px] font-bold uppercase text-slate-400 lg:hidden">{item.cargo}</span>
                    </div>
                  </div>
                </td>
                <td className="hidden px-3 py-3 text-left lg:table-cell">
                  <div className="flex flex-col">
                    <span className="text-[12px] font-bold text-slate-600 dark:text-slate-300">{item.cargo || "Empleado"}</span>
                    {tipo === "asistencia" && item.detalle ? (
                      <span className="text-[10px] font-semibold uppercase tracking-tight text-slate-400">
                        {item.detalle}
                      </span>
                    ) : null}
                  </div>
                </td>
                <td className="px-3 py-3 text-center">
                  <div className="flex flex-col items-center justify-center gap-0.5">
                    <span className={`text-[14px] font-black tabular-nums tracking-tight ${tipo === "ventas" ? "text-emerald-600 dark:text-emerald-300" : "text-amber-600 dark:text-amber-300"}`}>
                      {item.valor || "0%"}
                    </span>
                    {tipo === "asistencia" && (
                      <span className="text-[10px] font-bold uppercase tracking-tight text-slate-400">
                        {item.porcentajeAsistencia}% asistencia
                      </span>
                    )}
                  </div>
                </td>
                <td className="px-3 py-3 text-center hidden md:table-cell">
                  <Badge className="text-[10px] font-black bg-slate-100 text-slate-600 border-none uppercase px-2 py-0.5 tracking-tight dark:bg-slate-800 dark:text-slate-300">
                    {item.area || "General"}
                  </Badge>
                </td>
                <td className="px-4 py-3 hidden sm:table-cell">
                  <div className="flex items-center gap-2 justify-end">
                    <Progress value={Number.isFinite(item.pct) ? item.pct : 0} className="h-2 w-24 bg-slate-100 dark:bg-slate-800" />
                    <span className="text-[11px] font-black text-slate-500 dark:text-slate-300 tabular-nums w-8 text-right tracking-tight">
                      {Math.round(Number.isFinite(item.pct) ? item.pct : 0)}%
                    </span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <TablePagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={filtered.length}
          pageSize={PAGE_SIZE}
          onPageChange={setCurrentPage}
        />
      </Card>
    </div>
  );
});
