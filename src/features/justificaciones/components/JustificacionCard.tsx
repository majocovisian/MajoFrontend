import * as React from "react";
import { 
  FileText, Calendar, Users,
  Download, Edit 
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Justificacion } from "@/types/justificacion.types";

interface Props {
  justificacion: Justificacion;
  onApprove: () => void;
  onReject: () => void;
}

export function JustificacionCard({ justificacion, onApprove, onReject }: Props) {
  const getBadgeColor = (estado: string) => {
    switch (estado) {
      case "Pendiente": return "bg-amber-100 text-amber-700 hover:bg-amber-100";
      case "Aprobado": return "bg-green-100 text-green-700 hover:bg-green-100";
      case "Desaprobado": return "bg-red-100 text-red-700 hover:bg-red-100";
      default: return "bg-gray-100 text-gray-700 hover:bg-gray-100";
    }
  };

  return (
    <Card className="shadow-lg border-none bg-white/95 backdrop-blur-sm rounded-xl overflow-hidden flex flex-col text-left">
      <CardContent className="p-6 flex flex-col h-full">
        <div className="flex justify-between items-start mb-4">
          <div className="flex items-start gap-3">
            <div className="p-2 bg-blue-50 text-blue-500 rounded-lg shrink-0">
              <FileText size={20} />
            </div>
            <div className="text-left">
              <h3 className="font-bold text-gray-900 text-lg leading-none">{justificacion.empleado}</h3>
              <p className="text-sm text-gray-500 mt-1">{justificacion.codigo}</p>
            </div>
          </div>
          <Badge className={`px-4 py-1 text-sm font-bold border-none whitespace-nowrap ${getBadgeColor(justificacion.estado)}`}>
            {justificacion.estado}
          </Badge>
        </div>

        <div className="mt-2 space-y-4 flex-1 text-left">
          <div>
            <p className="text-sm font-semibold text-gray-700">{justificacion.tipo}</p>
            <div className="flex items-center gap-2 text-sm text-gray-500 mt-1">
              <Users size={14} />
              <span>{justificacion.casos} Caso</span>
            </div>
          </div>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 text-sm">
            <div className="flex items-center gap-2 text-gray-500">
              <Calendar size={14} />
              <span>{justificacion.fechas}</span>
            </div>
            <div className="flex items-center gap-1 text-gray-700">
              <span className="text-xs text-gray-400">Caso:</span>
              <span className="font-semibold text-xs text-green-600">
                {justificacion.casoDetalle}
              </span>
            </div>
          </div>
        </div>

        <div className="mt-6 pt-4 border-t border-gray-100 flex items-center justify-between">
          <Button variant="outline" size="sm" className="text-xs font-semibold border-gray-300">
            Ver Documento
          </Button>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              className="text-xs hover:bg-gray-50 border-gray-300 disabled:opacity-50"
              onClick={onApprove}
              disabled={justificacion.estado !== 'Pendiente'}
            >
              Aprobar
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="text-xs hover:bg-gray-50 border-gray-300 disabled:opacity-50"
              onClick={onReject}
              disabled={justificacion.estado !== 'Pendiente'}
            >
              Desaprobar
            </Button>
            <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-500">
              <Download size={16} />
            </Button>
            <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-500">
              <Edit size={16} />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
