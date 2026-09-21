// src/features/asistencia/components/AsistenciaTable.tsx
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
  fechaReporte: string; // YYYY-MM-DD
  tick: number; // segundos desde el último fetch (countdown de baño en vivo)
  canEdit: boolean;
}

const estadoBadge = (estado: RegistroAsistencia["estado"]): string => {
  switch (estado) {
    case "puntual":
      return "bg-green-100/50 text-green-700 dark:bg-emerald-500/15 dark:text-emerald-300";
    case "tardanza":
      return "bg-amber-100/50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300";
    case "ausente":
      return "bg-destructive/10 text-destructive dark:bg-rose-500/15 dark:text-rose-300";
    default:
      return "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400";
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
      // El refresco de la tabla llega solo por socket (estadisticas:registro)
    } catch (e: any) {
      setError(e?.response?.data?.message || "Error al editar la entrada");
    } finally {
      setSaving(false);
    }
  };

  // Baño: arranca en 20:00 y disminuye con el uso (cerrado + turno activo en vivo)
  const banoInfo = (r: RegistroAsistencia) => {
    const activoSeg = (r.banoActivoSeg ?? 0) + (r.banoActivo ? tick : 0);
    const usado = (r.banoUsadoMin ?? 0) * 60 + activoSeg;
    const total = (r.banoLimiteMin ?? 0) * 60;
    return { restante: Math.max(0, total - usado), excedido: usado > total };
  };

  const colCount = canEdit ? 10 : 9;

  return (
    <Card className="overflow-hidden rounded-md border border-slate-200 bg-white shadow-md dark:border-slate-800 dark:bg-slate-900">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead className="bg-card border-b border-border/50 sticky top-0 z-10">
            <tr className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">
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
          <tbody className="divide-y divide-border/30">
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
                    className="group hover:bg-muted/30 transition-all"
                  >
                    {/* Solo el nombre */}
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
                        <p className="text-xs font-black text-foreground">
                          {r.empleadoNombre}
                        </p>
                      </div>
                    </td>
                    {/* Estado sin minutos */}
                    <td className="px-4 py-3.5 text-center">
                      <Badge
                        className={`rounded-full px-4 py-1 text-[9px] font-black border-none uppercase shadow-sm ${estadoBadge(r.estado)}`}
                      >
                        ● {estadoLabel(r.estado)}
                      </Badge>
                    </td>
                    <td
                      className={`px-4 py-3.5 text-center text-xs font-black tabular-nums ${
                        r.estado === "tardanza"
                          ? "text-destructive"
                          : "text-foreground"
                      }`}
                    >
                      {r.horaEntrada ?? "--:--"}
                    </td>
                    <td className="px-4 py-3.5 text-xs font-bold text-muted-foreground/60 text-center tabular-nums">
                      {r.inicioBreak ?? "--:--"}
                    </td>
                    <td className="px-4 py-3.5 text-xs font-bold text-muted-foreground/60 text-center tabular-nums">
                      {r.finBreak ?? "--:--"}
                    </td>
                    <td className="px-4 py-3.5 text-xs font-bold text-muted-foreground/60 text-center tabular-nums">
                      {r.inicioAlmuerzo ?? "--:--"}
                    </td>
                    <td className="px-4 py-3.5 text-xs font-bold text-muted-foreground/60 text-center tabular-nums">
                      {r.finAlmuerzo ?? "--:--"}
                    </td>
                    {/* Baño: 20:00 inicial, baja con el uso */}
                    <td
                      className={`px-4 py-3.5 text-center text-xs font-black tabular-nums ${
                        bano.excedido
                          ? "text-destructive"
                          : "text-muted-foreground/60"
                      }`}
                    >
                      {fmtSeg(bano.restante)}
                    </td>
                    <td className="px-4 py-3.5 text-xs font-black text-foreground uppercase text-center tabular-nums">
                      {r.horaSalida ?? "--:--"}
                    </td>
                    {/* Acciones: editar entrada */}
                    {canEdit && (
                      <td className="px-4 py-3.5 text-center">
                        <Button
                          variant="ghost"
                          size="icon"
                          disabled={!r.registroId}
                          onClick={() => abrirEdicion(r)}
                          className="h-8 w-8 cursor-pointer rounded-lg text-slate-500 hover:bg-slate-100 hover:text-sky-600 disabled:cursor-not-allowed disabled:opacity-30 dark:hover:bg-slate-800"
                          title="Editar hora de entrada"
                        >
                          <Pencil size={15} />
                        </Button>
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

      {/* MODAL EDITAR ENTRADA */}
      <Dialog
        open={!!editing}
        onOpenChange={(open) => {
          if (!open) setEditing(null);
        }}
      >
        <DialogContent className="max-w-sm bg-white dark:bg-[#151c2c] border border-slate-200 dark:border-[#243049] text-slate-900 dark:text-white rounded-xl shadow-2xl p-6">
          <DialogHeader className="border-b border-slate-200 dark:border-[#243049] pb-4">
            <DialogTitle className="text-lg font-black text-sky-600 dark:text-[#00e5ff] flex items-center gap-2">
              <Pencil size={18} /> Editar Entrada
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {editing?.empleadoNombre} · {fechaReporte}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <label className="text-[10px] font-black text-slate-500 uppercase">
              Nueva hora de entrada
            </label>
            <Input
              type="time"
              value={hora}
              onChange={(e) => setHora(e.target.value)}
              className="h-10 bg-slate-50 border-slate-200 rounded-md text-sm font-bold tabular-nums"
            />
            {error && <p className="text-xs font-bold text-red-500">{error}</p>}
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <DialogClose asChild>
              <Button
                type="button"
                variant="outline"
                className="text-xs font-black uppercase tracking-wider rounded-lg h-9 px-4 border-slate-200 hover:bg-slate-100 cursor-pointer"
              >
                Cancelar
              </Button>
            </DialogClose>
            <Button
              type="button"
              onClick={guardarEdicion}
              disabled={saving || !hora}
              className="bg-[#004a99] hover:bg-[#0061bd] text-white font-black text-xs uppercase tracking-wider rounded-lg h-9 px-5 cursor-pointer disabled:opacity-50"
            >
              {saving ? "Guardando..." : "Guardar"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
