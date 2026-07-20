// src/features/formularios/components/FormulariosOptionsTable.tsx
import * as React from "react";
import { Edit, GripVertical, Layers3, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";
import type { CatalogoMeta, OptionItem } from "@/types/catalogo.types";

interface Props {
  options: OptionItem[];
  currentMeta?: CatalogoMeta; // ✅ Opcional
  editingId: number | null;
  setEditingId: (id: number | null) => void;
  onUpdate: (id: number, name: string) => void;
  onDelete: (id: number) => void;
  onReorder: (draggedId: number, targetId: number) => void;
}

export function FormulariosOptionsTable({
  options,
  currentMeta,
  editingId,
  setEditingId,
  onUpdate,
  onDelete,
  onReorder,
}: Props) {
  const [draggedId, setDraggedId] = React.useState<number | null>(null);
  const [editValue, setEditValue] = React.useState("");

  if (!currentMeta) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-white text-center shadow-sm">
        <Layers3 className="mb-4 h-12 w-12 text-slate-300" />
        <h3 className="text-lg font-black text-slate-600">
          Sin categoría seleccionada
        </h3>
        <p className="mt-2 max-w-xs text-sm text-slate-500">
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
    if (draggedId !== null && draggedId !== targetId)
      onReorder(draggedId, targetId);
    setDraggedId(null);
  };

  return (
    <div className="flex min-h-[70vh] flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white text-left shadow-sm">
      <div className="flex flex-row items-center justify-between gap-4 border-b border-slate-100 px-8 pb-6 pt-8">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-slate-100 text-[#004a99]">
            <Layers3 className="h-5 w-5" />
          </div>
          <div className="space-y-1">
            <p className="text-[10px] font-black uppercase tracking-[0.28em] text-[#0061bd]">
              {currentMeta.group}
            </p>
            <h3 className="text-xl font-black uppercase text-slate-900">
              {currentMeta.label}
            </h3>
            <p className="text-xs font-medium text-slate-500">
              {currentMeta.description}
            </p>
          </div>
        </div>
        <Badge
          variant="secondary"
          className="rounded-full bg-slate-100 px-3 py-1 font-black text-slate-600 hover:bg-slate-100"
        >
          {options.length} opciones
        </Badge>
      </div>

      <div className="grid gap-3 border-b border-slate-100 bg-slate-50 px-8 py-4 md:grid-cols-3">
        <MiniStat label="Formulario" value="RRHH" />
        <MiniStat label="Campo" value={currentMeta.label} />
        <MiniStat label="Orden" value="Arrastrable" />
      </div>

      <CardContent className="flex-1 p-0">
        <div className="px-4 py-3">
          <Table>
            <TableBody>
              {options.map((option, index) => (
                <TableRow
                  key={option.id}
                  draggable
                  onDragStart={(e) => handleDragStart(e, option.id)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => handleDrop(e, option.id)}
                  className={`group cursor-grab border-b border-slate-100 transition-colors hover:bg-slate-50 active:cursor-grabbing ${draggedId === option.id ? "opacity-50" : ""}`}
                >
                  <TableCell className="w-16 py-4 pl-4 text-center">
                    <div className="inline-flex rounded-xl bg-slate-100 p-1.5 text-slate-400 transition-colors group-hover:bg-slate-200 group-hover:text-slate-600">
                      <GripVertical className="h-4 w-4" />
                    </div>
                  </TableCell>
                  <TableCell className="w-16 py-4">
                    <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#004a99]/10 text-xs font-black text-[#004a99]">
                      {index + 1}
                    </span>
                  </TableCell>
                  <TableCell className="text-left text-sm font-black text-slate-800">
                    {editingId === option.id ? (
                      <Input
                        value={editValue}
                        onChange={(e) => setEditValue(e.target.value)}
                        className="h-9 max-w-70 rounded-xl border-slate-200 py-1"
                        autoFocus
                        onKeyDown={(e) => {
                          if (e.key === "Enter") onUpdate(option.id, editValue);
                          if (e.key === "Escape") setEditingId(null);
                        }}
                      />
                    ) : (
                      <div>
                        <p>{option.name}</p>
                        {option.description && (
                          <p className="mt-1 text-xs font-medium text-slate-500">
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
                            className="h-8 rounded-full bg-emerald-500 font-bold text-white hover:bg-emerald-600"
                          >
                            Guardar
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => setEditingId(null)}
                            className="h-8 rounded-full text-slate-500"
                          >
                            Cancelar
                          </Button>
                        </>
                      ) : (
                        <>
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => startEdit(option.id, option.name)}
                            className="h-8 w-8 rounded-full text-[#0061bd] hover:bg-blue-50 hover:text-[#004b93]"
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => onDelete(option.id)}
                            className="h-8 w-8 rounded-full text-red-500 hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {options.length === 0 && (
                <TableRow>
                  <TableCell
                    colSpan={4}
                    className="py-10 text-center text-sm font-semibold text-slate-500"
                  >
                    No hay opciones registradas para este catálogo.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </div>
  );
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-3">
      <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
        {label}
      </p>
      <p className="mt-1 text-sm font-black text-slate-800">{value}</p>
    </div>
  );
}
