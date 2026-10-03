import * as React from "react";
import { Pencil } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { getAvatarUrl } from "@/lib/media";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogClose,
} from "@/components/ui/dialog";
import { estadisticasService } from "@/features/estadisticas/services/estadisticasService";
import type {
  RegistroAsistencia,
  ModoReporte,
} from "../hooks/useAsistenciaReporte";
import { useState } from "react";
import { TablePagination } from "@/components/shared/TablePagination";

const PAGE_SIZE = 10;

interface Props {
  registros: RegistroAsistencia[];
  modo: ModoReporte;
  loading: boolean;
  fechaReporte: string;
  tick: number;
  canEdit: boolean;
}

const estadoBadge = (
  estado: RegistroAsistencia["estado"],
): { bg: string; text: string } => {
  switch (estado) {
    case "puntual":
      return { bg: "#22c55e", text: "#ffffff" };
    case "tardanza":
      return { bg: "#f59e0b", text: "#ffffff" };
    case "ausente":
      return { bg: "#ef4444", text: "#ffffff" };
    case "justificado":
      return { bg: "#9333ea", text: "#ffffff" };
    default:
      return { bg: "#94a3b8", text: "#ffffff" };
  }
};

const estadoLabel = (estado: RegistroAsistencia["estado"]): string => {
  switch (estado) {
    case "puntual":
      return "PUNTUAL";
    case "tardanza":
      return "TARDANZA";
    case "ausente":
      return "AUSENTE";
    case "justificado":
      return "JUSTIFICADO";
    case "no_laborable":
      return "NO LABORABLE";
    default:
      return "SIN MARCAR";
  }
};

const fmtSeg = (seg: number): string => {
  const m = Math.floor(seg / 60)
    .toString()
    .padStart(2, "0");
  const s = (seg % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
};

export function AsistenciaTable({
  registros,
  modo,
  loading,
  fechaReporte,
  tick,
  canEdit,
}: Props) {
  const [editing, setEditing] = useState<RegistroAsistencia | null>(null);
  const [hora, setHora] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const totalPages = Math.max(1, Math.ceil(registros.length / PAGE_SIZE));
  const pageRegistros = registros.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  React.useEffect(() => {
    setCurrentPage(1);
  }, [registros]);

  const abrirEdicion = (r: RegistroAsistencia) => {
    setHora(r.horaEntrada ?? "");
    setError(null);
    setEditing(r);
  };

  const guardarEdicion = async () => {
    if (!editing?.registroId || !hora) return;
    setSaving(true);
    setError(null);
    try {
      await estadisticasService.actualizarRegistro(editing.registroId, {
        entrada: `${fechaReporte}T${hora}:00`,
      });
      setEditing(null);
    } catch (e: any) {
      setError(e?.response?.data?.message || "Error al editar la entrada");
    } finally {
      setSaving(false);
    }
  };

  const banoInfo = (r: RegistroAsistencia) => {
    const activoSeg = (r.banoActivoSeg ?? 0) + (r.banoActivo ? tick : 0);
    const usado = (r.banoUsadoMin ?? 0) * 60 + activoSeg;
    const total = (r.banoLimiteMin ?? 0) * 60;
    return { restante: Math.max(0, total - usado), excedido: usado > total };
  };

  const colCount = canEdit ? 10 : 9;

  return (
    <Card className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-700 sticky top-0 z-10">
            <tr className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest">
              <th className="px-8 py-5">EMPLEADO</th>
              <th className="px-4 py-5 text-center">ESTADO</th>
              <th className="px-4 py-5 text-center uppercase">Entrada</th>
              <th className="px-4 py-5 text-center uppercase">Inicio Break</th>
              <th className="px-4 py-5 text-center uppercase">Fin Break</th>
              <th className="px-4 py-5 text-center uppercase">
                Inicio Almuerzo
              </th>
              <th className="px-4 py-5 text-center uppercase">Fin Almuerzo</th>
              <th className="px-4 py-5 text-center uppercase">Baño</th>
              <th className="px-4 py-5 text-center uppercase">Salida</th>
              {canEdit && (
                <th className="px-4 py-5 text-center uppercase">Acciones</th>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {loading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <tr key={i}>
                  <td className="px-8 py-3.5">
                    <div className="flex items-center gap-4">
                      <div className="h-9 w-9 animate-pulse rounded-full bg-slate-200 dark:bg-slate-700" />
                      <div className="h-4 w-40 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
                    </div>
                  </td>
                  <td colSpan={colCount - 1} className="px-4 py-3.5">
                    <div className="h-4 w-full animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
                  </td>
                </tr>
              ))
            ) : registros.length === 0 ? (
              <tr>
                <td colSpan={colCount} className="px-8 py-12 text-center">
                  <p className="text-sm font-bold text-slate-400">
                    {modo === "recientes"
                      ? "Nadie ha marcado entrada todavía."
                      : "Sin resultados para la búsqueda."}
                  </p>
                  <p className="text-[11px] text-slate-400 mt-1">
                    {modo === "recientes"
                      ? "Los empleados aparecen aquí en cuanto marcan su entrada."
                      : "Prueba con otro nombre o cambia a la vista Todos."}
                  </p>
                </td>
              </tr>
            ) : (
              pageRegistros.map((r, i) => {
                const bano = banoInfo(r);
                return (
                  <tr
                    key={r.id || i}
                    className="group transition-colors hover:bg-[#004a99]/3 dark:hover:bg-slate-800/50"
                  >
                    <td className="px-8 py-3.5">
                      <div className="flex items-center gap-4">
                        <Avatar className="h-9 w-9 shadow-sm border border-border/50">
                          {getAvatarUrl(r.foto) && (
                            <AvatarImage src={getAvatarUrl(r.foto)!} alt={r.empleadoNombre} />
                          )}
                          <AvatarFallback className="text-[11px] font-black bg-muted text-muted-foreground">
                            {r.empleadoNombre
                              .split(" ")
                              .map((n) => n[0])
                              .join("")
                              .slice(0, 2)}
                          </AvatarFallback>
                        </Avatar>
                        <p className="text-xs font-black text-slate-900 dark:text-white">
                          {r.empleadoNombre}
                        </p>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-center">
                      <Badge
                        style={{
                          backgroundColor: estadoBadge(r.estado).bg,
                          color: estadoBadge(r.estado).text,
                        }}
                        className="rounded-full border-none px-3 py-1 text-[10px] font-black uppercase tracking-wider"
                      >
                        ● {estadoLabel(r.estado)}
                      </Badge>
                    </td>
                    <td
                      className={`px-4 py-3.5 text-center text-xs font-black tabular-nums ${
                        r.estado === "tardanza"
                          ? "text-red-500"
                          : "text-slate-900 dark:text-white"
                      }`}
                    >
                      {r.horaEntrada ?? "--:--"}
                    </td>
                    <td className="px-4 py-3.5 text-xs font-bold text-slate-400 dark:text-slate-500 text-center tabular-nums">
                      {r.inicioBreak ?? "--:--"}
                    </td>
                    <td
                      className={`px-4 py-3.5 text-xs text-center tabular-nums ${
                        r.breakExcedido
                          ? "font-black text-red-500"
                          : "font-bold text-slate-400 dark:text-slate-500"
                      }`}
                    >
                      {r.finBreak ?? "--:--"}
                    </td>
                    <td className="px-4 py-3.5 text-xs font-bold text-slate-400 dark:text-slate-500 text-center tabular-nums">
                      {r.inicioAlmuerzo ?? "--:--"}
                    </td>
                    <td
                      className={`px-4 py-3.5 text-xs text-center tabular-nums ${
                        r.almuerzoExcedido
                          ? "font-black text-red-500"
                          : "font-bold text-slate-400 dark:text-slate-500"
                      }`}
                    >
                      {r.finAlmuerzo ?? "--:--"}
                    </td>
                    <td
                      className={`px-4 py-3.5 text-center text-xs font-black tabular-nums ${
                        bano.excedido
                          ? "text-red-500"
                          : "text-slate-400 dark:text-slate-500"
                      }`}
                    >
                      {fmtSeg(bano.restante)}
                    </td>
                    <td className="px-4 py-3.5 text-xs font-black text-slate-900 dark:text-white uppercase text-center tabular-nums">
                      {r.horaSalida ?? "--:--"}
                    </td>
                    {canEdit && (
                      <td className="px-4 py-3.5 text-center">
                        <button
                          type="button"
                          disabled={!r.registroId}
                          onClick={() => abrirEdicion(r)}
                          className="mx-auto flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-[#004a99] hover:text-white hover:border-[#004a99] disabled:cursor-not-allowed disabled:opacity-30 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-[#004a99] dark:hover:text-white dark:hover:border-[#004a99]"
                          title="Editar hora de entrada"
                        >
                          <Pencil size={15} />
                        </button>
                      </td>
                    )}
                  </tr>
                );
              })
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

      <Dialog
        open={!!editing}
        onOpenChange={(open) => {
          if (!open) setEditing(null);
        }}
      >
        <DialogContent className="max-w-sm rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 shadow-2xl dark:border-slate-700 dark:bg-slate-900 dark:text-white">
          <DialogHeader className="border-b border-slate-200 dark:border-slate-700 pb-4">
            <DialogTitle className="text-lg font-black text-[#004a99] dark:text-[#5C9DFF] flex items-center gap-2">
              <Pencil size={18} /> Editar Entrada
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {editing?.empleadoNombre} · {fechaReporte}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <label className="text-[10px] font-black uppercase text-slate-500 dark:text-slate-300">
              Nueva hora de entrada
            </label>
            <Input
              type="time"
              value={hora}
              onChange={(e) => setHora(e.target.value)}
              className="h-10 rounded-xl border-slate-200 bg-white text-sm font-bold text-slate-900 shadow-sm focus:outline-none focus:ring-2 focus:ring-[#0061bd] dark:border-slate-700 dark:bg-slate-900 dark:text-white tabular-nums"
            />
            {error && <p className="text-xs font-bold text-red-500">{error}</p>}
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <DialogClose asChild>
              <Button
                type="button"
                variant="outline"
                className="h-9 rounded-full px-4 text-[10px] font-black uppercase text-slate-500 border-slate-200 hover:bg-slate-100 cursor-pointer dark:border-slate-700 dark:text-white dark:hover:bg-slate-800"
              >
                Cancelar
              </Button>
            </DialogClose>
            <Button
              type="button"
              onClick={guardarEdicion}
              disabled={saving || !hora}
              className="h-9 rounded-full bg-[#004a99] px-5 text-[10px] font-black uppercase text-white hover:bg-[#0061bd] cursor-pointer disabled:opacity-50"
            >
              {saving ? "Guardando..." : "Guardar"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
