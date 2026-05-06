"use client";

import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Edit, Trash2, GripVertical, Plus, Edit3 } from "lucide-react";

type OptionItem = { id: number; name: string };

const initialOptionsData: Record<string, OptionItem[]> = {
  bancos: [
    { id: 1, name: "BCP" },
    { id: 2, name: "BBVA" },
    { id: 3, name: "Scotiabank" },
    { id: 4, name: "Banco Nacional" },
  ],
  departamentos: [
    { id: 5, name: "Lima" },
    { id: 6, name: "Arequipa" },
    { id: 7, name: "Cusco" },
  ],
  cargos: [
    { id: 8, name: "Supervisor" },
    { id: 9, name: "Ejecutivo" },
  ]
};

export function AdminFormularios() {
  const [categoria, setCategoria] = React.useState("bancos");
  const [newOption, setNewOption] = React.useState("");

  const [optionsData, setOptionsData] = React.useState(initialOptionsData);
  const [editingId, setEditingId] = React.useState<number | null>(null);
  const [editValue, setEditValue] = React.useState("");

  const [draggedId, setDraggedId] = React.useState<number | null>(null);

  const [currentTime, setCurrentTime] = React.useState(new Date())

  React.useEffect(() => {
    const clock = setInterval(() => setCurrentTime(new Date()), 1000)
    return () => clearInterval(clock)
  }, [])

  const formattedTime = currentTime.toLocaleTimeString("es-PE", { hour: "2-digit", minute: "2-digit", hour12: true })
  const formattedDate = currentTime.toLocaleDateString("es-PE", { weekday: "long", day: "numeric", month: "long", year: "numeric" })

  const currentOptions = optionsData[categoria] || [];

  const handleAdd = () => {
    if (newOption.trim() === "") return;
    const newId = Date.now();
    setOptionsData({
      ...optionsData,
      [categoria]: [...currentOptions, { id: newId, name: newOption }]
    });
    setNewOption("");
  };

  const handleDelete = (id: number) => {
    setOptionsData({
      ...optionsData,
      [categoria]: currentOptions.filter(o => o.id !== id)
    });
  };

  const startEdit = (id: number, name: string) => {
    setEditingId(id);
    setEditValue(name);
  };

  const saveEdit = (id: number) => {
    if (editValue.trim() === "") return;
    setOptionsData({
      ...optionsData,
      [categoria]: currentOptions.map(o => o.id === id ? { ...o, name: editValue } : o)
    });
    setEditingId(null);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditValue("");
  };

  // Drag and Drop
  const onDragStart = (e: React.DragEvent, id: number) => {
    setDraggedId(id);
    e.dataTransfer.effectAllowed = "move";
  };

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault(); // allow drop
  };

  const onDrop = (e: React.DragEvent, targetId: number) => {
    e.preventDefault();
    if (draggedId === null || draggedId === targetId) return;

    const newOptions = [...currentOptions];
    const draggedIndex = newOptions.findIndex(o => o.id === draggedId);
    const targetIndex = newOptions.findIndex(o => o.id === targetId);

    const [draggedItem] = newOptions.splice(draggedIndex, 1);
    newOptions.splice(targetIndex, 0, draggedItem);

    setOptionsData({
      ...optionsData,
      [categoria]: newOptions
    });
    setDraggedId(null);
  };

  const categoriaLabel = categoria === 'bancos' ? 'Bancos' : categoria === 'departamentos' ? 'Departamentos' : 'Cargos';

  return (
    <div className="relative h-auto w-full font-inter p-4 md:p-8 space-y-8 bg-transparent animate-in fade-in duration-500">
      {/* ── HEADER ── */}
      <header className="flex flex-wrap justify-between items-start gap-4 pb-4 border-b border-slate-200">
        <div className="space-y-1">
          <h1 className="text-3xl font-black tracking-tighter uppercase text-[#004a99] leading-none">
            Formularios RRHH
          </h1>
          <p className="text-sm text-slate-500 font-medium">
            Configuración de parámetros — <span className="font-black text-[#0061bd]">Keneth David</span>
          </p>
        </div>
        <div className="text-right">
          <p className="text-3xl font-black text-[#004a99] leading-none tabular-nums">{formattedTime}</p>
          <p className="text-[11px] font-bold text-black mt-1 capitalize">{formattedDate}</p>
        </div>
      </header>

      {/* Grid de dos columnas */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Columna Izquierda: Formularios */}
        <div className="lg:col-span-4 space-y-6">
          
          <Card className="bg-white/90 backdrop-blur-xl border-none shadow-xl rounded-2xl">
            <CardContent className="p-6 space-y-4">
              <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center mb-2">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="7" height="7" x="14" y="3" rx="1"/><path d="M10 21V8a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-5a1 1 0 0 0-1-1H3"/></svg>
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-lg">Seleccionar Categoría</h3>
                <p className="text-xs text-slate-500 mt-1">Elija el campo que desea modificar para actualizar sus valores permitidos.</p>
              </div>
              <Select value={categoria} onValueChange={setCategoria}>
                <SelectTrigger className="w-full bg-white border-slate-200 h-11 text-sm font-medium">
                  <SelectValue placeholder="Seleccione..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="bancos">BANCOS</SelectItem>
                  <SelectItem value="departamentos">DEPARTAMENTOS</SelectItem>
                  <SelectItem value="cargos">CARGOS</SelectItem>
                </SelectContent>
              </Select>
            </CardContent>
          </Card>

          <Card className="bg-white/90 backdrop-blur-xl border-none shadow-xl rounded-2xl">
            <CardContent className="p-6 space-y-4">
              <div>
                <h3 className="font-bold text-slate-900 text-lg">Agregar Nueva Opción</h3>
                <p className="text-xs text-slate-500 mt-1">Añada un nuevo valor a la lista de '{categoriaLabel}'</p>
              </div>
              <div className="flex gap-2">
                <Input 
                  placeholder={categoria === 'bancos' ? "Ej. Pichincha" : "Nuevo valor"} 
                  className="bg-white border-slate-200 h-10 shadow-inner"
                  value={newOption}
                  onChange={(e) => setNewOption(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
                />
                <Button onClick={handleAdd} className="bg-[#0061bd] hover:bg-[#004b93] text-white px-5 h-10 font-semibold shadow-md shrink-0">
                  <Plus className="w-4 h-4 mr-1" /> Añadir
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Columna Derecha: Tabla de Opciones */}
        <div className="lg:col-span-8">
          <Card className="bg-white/95 backdrop-blur-xl border-none shadow-2xl rounded-2xl overflow-hidden min-h-[70vh] flex flex-col">
            <div className="flex flex-row items-center justify-between pb-6 pt-8 px-8 border-b border-slate-100">
              <div className="space-y-1">
                <h3 className="text-xl font-bold text-slate-900">Opciones Actuales</h3>
                <p className="text-xs text-slate-500 font-medium">
                  Existen {currentOptions.length} opciones en {categoriaLabel.toLowerCase()}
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
                    {currentOptions.map((option) => (
                      <TableRow 
                        key={option.id} 
                        draggable
                        onDragStart={(e) => onDragStart(e, option.id)}
                        onDragOver={onDragOver}
                        onDrop={(e) => onDrop(e, option.id)}
                        className={`border-b border-slate-100 hover:bg-slate-50 group cursor-grab active:cursor-grabbing ${draggedId === option.id ? 'opacity-50' : ''}`}
                      >
                        <TableCell className="w-16 text-center py-4 pl-4">
                          <div className="text-slate-400 p-1.5 rounded bg-slate-100 inline-flex transition-colors group-hover:text-slate-600 group-hover:bg-slate-200">
                            <GripVertical className="w-4 h-4" />
                          </div>
                        </TableCell>
                        <TableCell className="font-semibold text-sm text-slate-800">
                          {editingId === option.id ? (
                            <Input 
                              value={editValue} 
                              onChange={(e) => setEditValue(e.target.value)}
                              className="h-8 py-1 max-w-[200px]"
                              autoFocus
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') saveEdit(option.id);
                                if (e.key === 'Escape') cancelEdit();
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
                                <Button size="sm" onClick={() => saveEdit(option.id)} className="h-8 bg-green-500 hover:bg-green-600 text-white">Guardar</Button>
                                <Button size="sm" variant="ghost" onClick={cancelEdit} className="h-8 text-slate-500">Cancelar</Button>
                              </>
                            ) : (
                              <>
                                <Button size="icon" variant="ghost" onClick={() => startEdit(option.id, option.name)} className="h-8 w-8 text-[#0061bd] hover:text-[#004b93] hover:bg-blue-50">
                                  <Edit className="w-4 h-4" />
                                </Button>
                                <Button size="icon" variant="ghost" onClick={() => handleDelete(option.id)} className="h-8 w-8 text-red-500 hover:text-red-600 hover:bg-red-50">
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                    {currentOptions.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={3} className="text-center py-8 text-slate-500">
                          No hay opciones registradas para esta categoría.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
              <div className="mt-8 mb-6 text-center">
                <button className="text-xs font-semibold text-slate-500 hover:text-slate-800 transition-colors">
                  + Cargar más opciones
                </button>
              </div>
            </CardContent>
          </Card>
        </div>

      </div>
    </div>
  );
}
