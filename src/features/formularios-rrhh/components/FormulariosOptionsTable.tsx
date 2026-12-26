"use client";

import * as React from "react";
import { Edit, GripVertical, Layers3, Plus, RotateCcw, Search, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";
import type { CatalogoMeta, FiltroEstado, OptionItem } from "@/types/catalogo.types";
import { TablePagination } from "@/components/shared/TablePagination";

const PAGE_SIZE = 5;

const FILTROS_ESTADO: Array<{ value: FiltroEstado; label: string }> = [
  { value: "activos", label: "Activos" },
  { value: "inactivos", label: "Inactivos" },
  { value: "todos", label: "Todos" },
];

const normalizar = (texto: string) =>
  texto.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();

interface Props {
  options: OptionItem[];
  currentMeta?: CatalogoMeta;
  editingId: number | null;
  setEditingId: (id: number | null) => void;
  onAdd: (name: string) => void;
  onUpdate: (id: number, name: string) => void;
  onDelete: (id: number) => void | Promise<void>;
  onReactivate: (id: number) => void;
  onReorder: (draggedId: number, targetId: number) => void;
  filtroEstado: FiltroEstado;
  onFiltroEstadoChange: (value: FiltroEstado) => void;
}

export function FormulariosOptionsTable({
  options,
  currentMeta,
  editingId,
  setEditingId,
  onAdd,
  onUpdate,
  onDelete,
  onReactivate,
  onReorder,
  filtroEstado,
  onFiltroEstadoChange,
}: Props) {
  const [draggedId, setDraggedId] = React.useState<number | null>(null);
  const [editValue, setEditValue] = React.useState("");
  const [currentPage, setCurrentPage] = React.useState(1);
  const [toDeactivate, setToDeactivate] = React.useState<OptionItem | null>(null);
  const [deactivating, setDeactivating] = React.useState(false);
  const [busqueda, setBusqueda] = React.useState("");
  const [newOption, setNewOption] = React.useState("");

  const handleAdd = () => {
    if (newOption.trim()) {
      onAdd(newOption);
      setNewOption("");
    }
  };

  const confirmDeactivate = async () => {
    if (!toDeactivate) return;
    setDeactivating(true);
    try {
      await onDelete(toDeactivate.id);
      setToDeactivate(null);
    } finally {
      setDeactivating(false);
    }
  };

  React.useEffect(() => {
    setCurrentPage(1);
  }, [currentMeta?.key, filtroEstado]);

  React.useEffect(() => {
    setBusqueda("");
  }, [currentMeta?.key]);

  const termino = normalizar(busqueda);
  const encontradas = termino
    ? options.filter((o) => normalizar(`${o.name} ${o.description ?? ""}`).includes(termino))
    : options;

  const totalPages = Math.max(1, Math.ceil(encontradas.length / PAGE_SIZE));
  const paginaActual = Math.min(currentPage, totalPages);
  const inicioPagina = (paginaActual - 1) * PAGE_SIZE;
  const opcionesPagina = encontradas.slice(inicioPagina, inicioPagina + PAGE_SIZE);

  if (!currentMeta) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-white text-center shadow-sm dark:border-slate-700 dark:bg-slate-900">
        <Layers3 className="mb-4 h-12 w-12 text-slate-300 dark:text-slate-600" />
        <h3 className="text-lg font-black text-slate-600 dark:text-slate-300">
          Sin categoría seleccionada
        </h3>
        <p className="mt-2 max-w-xs text-sm text-slate-500 dark:text-slate-400">
          Selecciona una categoría del panel izquierdo.
        </p>
      </div>
    );
  }

  const startEdit = (id: number, name: string) => {
    setEditingId(id);
    setEditValue(name);
  };

  const handleDragStart = (event: React.DragEvent, id: number) => {
    setDraggedId(id);
    event.dataTransfer.effectAllowed = "move";
  };

  const handleDrop = (event: React.DragEvent, targetId: number) => {
    event.preventDefault();
    if (draggedId !== null && draggedId !== targetId) {
      onReorder(draggedId, targetId);
    }
    setDraggedId(null);
  };

  return (
    <div className="flex min-h-[70vh] flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white text-left shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-col gap-4 border-b border-slate-100 p-6 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#004a99]/10 text-[#004a99] dark:bg-[#5C9DFF]/20 dark:text-[#5C9DFF]">
            <Layers3 className="h-5 w-5" />
          </div>
          <div className="space-y-1">
            <p className="text-[10px] font-black uppercase tracking-[0.28em] text-[#0061bd] dark:text-[#5C9DFF]">
              {currentMeta.group}
            </p>
            <h3 className="text-xl font-black uppercase text-slate-900 dark:text-white">
              {currentMeta.label}
            </h3>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {currentMeta.description}
            </p>
          </div>
        </div>
        <Badge
          variant="secondary"
          className="w-fit rounded-full bg-[#004a99]/10 px-3 py-1 font-black text-[#004a99] hover:bg-[#004a99]/10 dark:bg-[#5C9DFF]/20 dark:text-[#5C9DFF] dark:hover:bg-[#5C9DFF]/20"
        >
          {options.length} opciones
        </Badge>
      </div>

      <div className="flex flex-col gap-3 border-b border-slate-100 bg-slate-50 px-6 py-5 dark:border-slate-800 dark:bg-slate-800/50 sm:flex-row">
        <Input
          placeholder="Nuevo valor"
          aria-label={`Agregar opción a ${currentMeta.label}`}
          className="h-10 flex-1 rounded-xl border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          value={newOption}
          onChange={(e) => setNewOption(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleAdd()}
        />
        <Button
          onClick={handleAdd}
          className="h-10 shrink-0 rounded-full bg-[#004a99] px-5 font-black text-white hover:bg-[#0061bd]"
        >
          <Plus className="w-4 h-4 mr-1" /> Añadir
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-3 border-b border-slate-100 px-6 py-4 dark:border-slate-800">
        <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-500">
          Mostrar
        </span>
        <div className="inline-flex gap-1 rounded-xl border border-slate-200 bg-slate-100 p-1 dark:border-slate-800 dark:bg-slate-900">
          {FILTROS_ESTADO.map((f) => (
            <button
              key={f.value}
              type="button"
              onClick={() => onFiltroEstadoChange(f.value)}
              className={`rounded-lg px-3 py-1.5 text-[11px] font-black uppercase transition-all ${
                filtroEstado === f.value
                  ? "bg-white text-[#004a99] shadow-sm dark:bg-slate-800 dark:text-[#5C9DFF]"
                  : "text-slate-500 hover:text-slate-700 dark:text-slate-500 dark:hover:text-slate-300"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
        <div className="relative w-full sm:ml-auto sm:w-64">
          <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={busqueda}
            onChange={(e) => {
              setBusqueda(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Buscar opción..."
            aria-label={`Buscar en ${currentMeta.label}`}
            className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-xs font-bold text-slate-900 shadow-sm placeholder:font-medium placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0061bd] dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 border-b border-slate-100 bg-slate-50 p-6 dark:border-slate-800 dark:bg-slate-800/50 sm:grid-cols-3">
        <MiniStat label="Formulario" value="RRHH" />
        <MiniStat label="Campo" value={currentMeta.label} />
        <MiniStat label="Orden" value={termino ? "Fijo al buscar" : "Arrastrable"} />
      </div>

      <CardContent className="flex-1 p-0">
        <div className="overflow-x-auto">
          <Table>
            <TableBody>
              {opcionesPagina.map((option, index) => (
                <TableRow
                  key={option.id}
                  draggable={!termino}
                  onDragStart={(e) => handleDragStart(e, option.id)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => handleDrop(e, option.id)}
                  className={`group cursor-grab border-b border-slate-100 transition-colors hover:bg-[#004a99]/3 active:cursor-grabbing dark:border-slate-800 dark:hover:bg-slate-800/50 ${
                    option.activo === false ? "opacity-60" : ""
                  }`}
                >
                  <TableCell className="w-16 py-4 pl-4 text-center">
                    <div className="inline-flex rounded-lg bg-slate-100 p-1.5 text-slate-400 transition-colors duration-200 group-hover:bg-slate-200 group-hover:text-slate-600 dark:bg-slate-800 dark:text-slate-500 dark:group-hover:bg-slate-700 dark:group-hover:text-slate-300">
                      <GripVertical className="h-4 w-4" />
                    </div>
                  </TableCell>
                  <TableCell className="w-16 py-4">
                    <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#004a99]/10 text-xs font-black text-[#004a99] dark:bg-[#5C9DFF]/20 dark:text-[#5C9DFF]">
                      {termino ? options.indexOf(option) + 1 : inicioPagina + index + 1}
                    </span>
                  </TableCell>
                  <TableCell className="text-left text-sm font-black text-slate-800 dark:text-slate-200">
                    {editingId === option.id ? (
                      <Input
                        value={editValue}
                        onChange={(e) => setEditValue(e.target.value)}
                        className="h-9 max-w-xs rounded-xl border-slate-200 py-1 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                        autoFocus
                        onKeyDown={(e) => {
                          if (e.key === "Enter") onUpdate(option.id, editValue);
                          if (e.key === "Escape") setEditingId(null);
                        }}
                      />
                    ) : (
                      <div>
                        <div className="flex items-center gap-2">
                          <p>{option.name}</p>
                          {option.activo === false && (
                            <Badge
                              variant="secondary"
                              className="rounded-full bg-red-100 px-2 py-0 text-[10px] font-black uppercase text-red-600 dark:bg-red-900/30 dark:text-red-400"
                            >
                              Inactivo
                            </Badge>
                          )}
                        </div>
                        {option.description && (
                          <p className="mt-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                            {option.description}
                          </p>
                        )}
                      </div>
                    )}
                  </TableCell>
                  <TableCell className="py-4 pr-6 text-right">
                    <div className="flex justify-end gap-2 opacity-75 transition-opacity group-hover:opacity-100">
                      {editingId === option.id ? (
                        <>
                          <Button
                            size="sm"
                            onClick={() => onUpdate(option.id, editValue)}
                            className="h-8 rounded-full bg-emerald-500 font-bold text-white transition-colors hover:bg-emerald-600 dark:bg-emerald-600 dark:hover:bg-emerald-500"
                          >
                            Guardar
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => setEditingId(null)}
                            className="h-8 rounded-full text-slate-500 transition-colors hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
                          >
                            Cancelar
                          </Button>
                        </>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => startEdit(option.id, option.name)}
                            className="flex h-9 w-9 items-center justify-center rounded-xl border accion-azul transition-colors"
                          >
                            <Edit className="h-4 w-4" />
                          </button>
                          {option.activo === false ? (
                            <button
                              type="button"
                              onClick={() => onReactivate(option.id)}
                              title="Reactivar"
                              className="flex h-9 w-9 items-center justify-center rounded-xl border accion-verde transition-colors"
                            >
                              <RotateCcw className="h-4 w-4" />
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setToDeactivate(option)}
                              title="Desactivar"
                              className="flex h-9 w-9 items-center justify-center rounded-xl border accion-rojo transition-colors"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {encontradas.length === 0 && (
                <TableRow>
                  <TableCell
                    colSpan={4}
                    className="py-10 text-center text-sm font-semibold text-slate-500 dark:text-slate-400"
                  >
                    {termino
                      ? `No hay opciones que coincidan con "${busqueda.trim()}".`
                      : "No hay opciones registradas para este catálogo."}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
        <TablePagination
          currentPage={paginaActual}
          totalPages={totalPages}
          totalItems={encontradas.length}
          pageSize={PAGE_SIZE}
          onPageChange={setCurrentPage}
        />
      </CardContent>

      <Dialog
        open={toDeactivate !== null}
        onOpenChange={(open) => {
          if (!open && !deactivating) setToDeactivate(null);
        }}
      >
        <DialogContent className="border-slate-200 bg-white text-slate-900 dark:border-white/10 dark:bg-slate-900 dark:text-white sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-rose-600 dark:text-rose-400">
              <Trash2 size={18} /> ¿Desactivar opción?
            </DialogTitle>
            <DialogDescription className="text-slate-600 dark:text-slate-300">
              Estás por desactivar <strong>{toDeactivate?.name}</strong> de{" "}
              <strong>{currentMeta.label}</strong>. Dejará de aparecer en los
              formularios, pero podrás reactivarla desde la pestaña Inactivos.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              disabled={deactivating}
              onClick={() => setToDeactivate(null)}
              className="rounded-full border-slate-300 dark:border-white/10"
            >
              Cancelar
            </Button>
            <Button
              type="button"
              disabled={deactivating}
              onClick={confirmDeactivate}
              className="rounded-full bg-gradient-to-br from-rose-500 to-red-700 text-white hover:from-rose-400 hover:to-red-600"
            >
              {deactivating ? "Desactivando..." : "Sí, desactivar"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
      <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-500">
        {label}
      </p>
      <p className="mt-1 text-sm font-black text-slate-800 dark:text-slate-200">
        {value}
      </p>
    </div>
  );
}
