import * as React from "react";
import { Calendar as CalendarIcon } from "lucide-react";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tarea } from "@/types/tarea.types";

interface Props {
  tarea: Tarea;
  onComplete: () => void;
  onDelete: () => void;
}

export function TareaCard({ tarea, onComplete, onDelete }: Props) {
  const getEstadoBadge = (estado: string) => {
    switch (estado) {
      case "Pendiente": return "bg-amber-100 text-amber-700 hover:bg-amber-100";
      case "En Progreso": return "bg-blue-100 text-blue-700 hover:bg-blue-100";
      case "Completada": return "bg-green-100 text-green-700 hover:bg-green-100";
      default: return "bg-gray-100 text-gray-700 hover:bg-gray-100";
    }
  };

  return (
    <Card className="border-none shadow-lg bg-white/95 backdrop-blur-sm border-t-4 border-[#004a99] overflow-hidden text-left">
      <CardHeader className="p-3 pb-0">
        <div className="flex justify-between items-start gap-2">
          <CardTitle className="text-lg font-black text-slate-800 leading-tight flex-1 uppercase">{tarea.asignadoA}</CardTitle>
          <Badge className={`${getEstadoBadge(tarea.estado)} font-bold text-[10px] px-2 py-0.5 border-none shadow-sm`}>
            {tarea.estado.toUpperCase()}
          </Badge>
        </div>
        <p className="text-sm font-black text-slate-700 mt-2">{tarea.titulo}</p>
        {tarea.descripcion && (
          <p className="text-xs font-medium text-slate-500 mt-1 line-clamp-2">{tarea.descripcion}</p>
        )}
      </CardHeader>
      
      <CardContent className="p-3 pt-2 pb-2">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-400">
          <CalendarIcon size={12} /> <span>{tarea.fechaVencimiento}</span>
        </div>
      </CardContent>

      <CardFooter className="p-3 pt-2 flex gap-2 border-t border-slate-50">
        <Button 
          onClick={onComplete}
          size="sm" 
          disabled={tarea.estado === 'Completada'}
          className="flex-1 bg-green-600 hover:bg-green-700 text-white font-bold text-[11px] h-8 px-2 shadow-sm"
        >
          {tarea.estado === 'Completada' ? 'COMPLETADA' : 'TERMINADO'}
        </Button>
        <Button 
          onClick={onDelete}
          size="sm" 
          variant="outline" 
          className="flex-1 border-red-100 text-red-500 hover:bg-red-50 font-bold text-[11px] h-8 px-2"
        >
          ELIMINAR
        </Button>
      </CardFooter>
    </Card>
  );
}
