import * as React from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Eye, Edit } from "lucide-react";
import { Venta } from "@/types/comision.types";

interface Props {
  ventas: Venta[];
  showAsesor?: boolean;
  onView?: (venta: Venta) => void;
  onEdit?: (venta: Venta) => void;
}

export function ComisionTable({ ventas, showAsesor = false, onView, onEdit }: Props) {
  return (
    <div className="p-0 overflow-x-auto">
      <Table>
        <TableHeader className="bg-gray-50/50">
          <TableRow className="border-none text-left">
            {showAsesor && <TableHead className="text-xs font-bold text-gray-500 uppercase tracking-wider pl-8 py-4">ASESOR</TableHead>}
            <TableHead className="text-xs font-bold text-gray-500 uppercase tracking-wider py-4 pl-8">DNI CLIENTE</TableHead>
            <TableHead className="text-xs font-bold text-gray-500 uppercase tracking-wider py-4">NOMBRE CLIENTE</TableHead>
            <TableHead className="text-xs font-bold text-gray-500 uppercase tracking-wider py-4">CAMPAÑA</TableHead>
            <TableHead className="text-xs font-bold text-gray-500 uppercase tracking-wider py-4">ESTADO</TableHead>
            <TableHead className="text-xs font-bold text-gray-500 uppercase tracking-wider py-4">FECHA</TableHead>
            {(onView || onEdit) && <TableHead className="text-xs font-bold text-gray-500 uppercase tracking-wider py-4 text-center">ACCIONES</TableHead>}
          </TableRow>
        </TableHeader>
        <TableBody>
          {ventas.map((sale) => (
            <TableRow key={sale.id} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors text-left">
              {showAsesor && <TableCell className="pl-8 py-4 font-bold text-gray-900 text-sm">Asesor {sale.empleadoId}</TableCell>}
              <TableCell className="pl-8 py-4 font-bold text-gray-900 text-sm">{sale.dniCliente}</TableCell>
              <TableCell className="py-4 text-gray-600 font-medium text-sm">{sale.nombreCliente}</TableCell>
              <TableCell className="py-4 text-gray-600 font-medium text-sm">{sale.campana}</TableCell>
              <TableCell className="py-4">
                {/* CORREGIDO: sale.estado === 'CANCELADA' */}
                <Badge className={`font-bold border-none shadow-none text-[9px] px-2 py-0.5 tracking-wider
                  ${sale.estado === 'CIERRE COMPLETO' ? 'bg-emerald-100 text-emerald-600' : sale.estado === 'CANCELADA' ? 'bg-red-100 text-red-600' : 'bg-amber-100 text-amber-600'}
                `}>
                  {sale.estado}
                </Badge>
              </TableCell>
              <TableCell className="py-4 text-gray-500 text-sm font-medium">{sale.fechaVenta}</TableCell>
              {(onView || onEdit) && (
                <TableCell className="py-4">
                  <div className="flex items-center justify-center gap-2">
                    {onView && (
                      <Button variant="ghost" size="icon" onClick={() => onView(sale)} className="h-8 w-8 text-[#0061bd] hover:bg-blue-50">
                        <Eye size={16} />
                      </Button>
                    )}
                    {onEdit && (
                      <Button variant="ghost" size="icon" onClick={() => onEdit(sale)} className="h-8 w-8 text-gray-500 hover:bg-gray-100">
                        <Edit size={16} />
                      </Button>
                    )}
                  </div>
                </TableCell>
              )}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}