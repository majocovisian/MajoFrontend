import * as React from "react";
import { GripVertical, Edit, Trash2 } from "lucide-react";
import { CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Table, TableBody, TableCell, TableRow 
} from "@/components/ui/table";
import { OptionItem } from "@/types/catalogo.types";

interface Props {
  options: OptionItem[];
  categoriaLabel: string;
  editingId: number | null;
  setEditingId: (id: number | null) => void;
  onUpdate: (id: number, name: string) => void;
  onDelete: (id: number) => void;
  onReorder: (draggedId: number, targetId: number) => void;
}

export function FormulariosOptionsTable({ 
  options, categoriaLabel, editingId, setEditingId, onUpdate, onDelete, onReorder 
}: Props) {
  const [draggedId, setDraggedId] = React.useState<number | null>(null);
  const [editValue, setEditValue] = React.useState("");

  const startEdit = (id: number, name: string) => {
    setEditingId(id);
    setEditValue(name);
  };

  const handleDragStart = (e: React.DragEvent, id: number) => {
    setDraggedId(id);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDrop = (e: React.DragEvent, targetId: number) => {
    e.preventDefault();
    if (draggedId !== null && draggedId !== targetId) {
      onReorder(draggedId, targetId);
    }
    setDraggedId(null);
  };

  return (
    <div className="bg-white/95 backdrop-blur-xl border-none shadow-2xl rounded-2xl overflow-hidden min-h-[70vh] flex flex-col text-left">
      <div className="flex flex-row items-center justify-between pb-6 pt-8 px-8 border-b border-slate-100">
        <div className="space-y-1">
          <h3 className="text-xl font-bold text-slate-900">Opciones Actuales</h3>
          <p className="text-xs text-slate-500 font-medium">
            Existen {options.length} opciones en {categoriaLabel.toLowerCase()}
          </p>
        </div>
        <Badge variant="secondary" className="bg-slate-100 text-slate-600 hover:bg-slate-100 font-semibold px-3 py-1">
          Categoría: {categoriaLabel}
        </Badge>
      </div>

      <CardContent className="p-0 flex-1">
        <div className="px-4 mt-2">
          <Table>
            <TableBody>
              {options.map((option) => (
                <TableRow 
                  key={option.id} 
                  draggable
                  onDragStart={(e) => handleDragStart(e, option.id)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => handleDrop(e, option.id)}
                  className={`border-b border-slate-100 hover:bg-slate-50 group cursor-grab active:cursor-grabbing ${draggedId === option.id ? 'opacity-50' : ''}`}
                >
                  <TableCell className="w-16 text-center py-4 pl-4">
                    <div className="text-slate-400 p-1.5 rounded bg-slate-100 inline-flex transition-colors group-hover:text-slate-600 group-hover:bg-slate-200">
                      <GripVertical className="w-4 h-4" />
                    </div>
                  </TableCell>
                  <TableCell className="font-semibold text-sm text-slate-800 text-left">
                    {editingId === option.id ? (
                      <Input 
                        value={editValue} 
                        onChange={(e) => setEditValue(e.target.value)}
                        className="h-8 py-1 max-w-[200px]"
                        autoFocus
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') onUpdate(option.id, editValue);
                          if (e.key === 'Escape') setEditingId(null);
                        }}
                      />
                    ) : (
                      option.name
                    )}
                  </TableCell>
                  <TableCell className="text-right pr-6 py-4">
                    <div className="flex justify-end gap-2 opacity-70 group-hover:opacity-100 transition-opacity">
                      {editingId === option.id ? (
                        <>
                          <Button size="sm" onClick={() => onUpdate(option.id, editValue)} className="h-8 bg-green-500 hover:bg-green-600 text-white">Guardar</Button>
                          <Button size="sm" variant="ghost" onClick={() => setEditingId(null)} className="h-8 text-slate-500">Cancelar</Button>
                        </>
                      ) : (
                        <>
                          <Button size="icon" variant="ghost" onClick={() => startEdit(option.id, option.name)} className="h-8 w-8 text-[#0061bd] hover:text-[#004b93] hover:bg-blue-50">
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button size="icon" variant="ghost" onClick={() => onDelete(option.id)} className="h-8 w-8 text-red-500 hover:text-red-600 hover:bg-red-50">
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {options.length === 0 && (
                <TableRow>
                  <TableCell colSpan={3} className="text-center py-8 text-slate-500">
                    No hay opciones registradas para esta categoría.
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
