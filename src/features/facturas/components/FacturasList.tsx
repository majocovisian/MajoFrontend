import * as React from "react";
import {
  Upload, Eye, Edit, Trash2, User, Download
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { Factura } from "@/types/factura.types";

interface Props {
  facturas: Factura[];
  onUpload: (id: number) => void;
  onDelete: (id: number) => void;
}

export function FacturasList({ facturas, onUpload, onDelete }: Props) {
  const getEstadoBadge = (estado: string) => {
    const baseClass = "border-none shadow-none font-[1000] py-1 px-3 rounded-full flex items-center w-fit mx-auto text-[10px]";
    return estado === "Pagado" 
      ? <Badge className={`${baseClass} bg-green-100 text-green-700`}><div className="h-1.5 w-1.5 rounded-full bg-green-500 mr-2" /> PAGADO</Badge>
      : <Badge className={`${baseClass} bg-orange-100 text-orange-600`}><div className="h-1.5 w-1.5 rounded-full bg-orange-500 mr-2" /> PENDIENTE</Badge>;
  };

  const descargarIndividual = (factura: Factura) => {
    if (!factura.fileUrl) return alert("No hay archivo disponible.");
    const link = document.createElement("a");
    link.href = factura.fileUrl;
    link.download = `Factura_${factura.empleado}.pdf`;
    link.click();
  };

  return (
    <div className="rounded-2xl overflow-hidden shadow-2xl border border-slate-200 bg-white text-left">
      <Table>
        <TableHeader className="bg-[#0052a1]">
          <TableRow className="border-none">
            <TableHead className="text-white font-[1000] text-[10px] uppercase p-5">Empleado en Planilla</TableHead>
            <TableHead className="text-white font-[1000] text-[10px] uppercase text-center">Monto de Pago</TableHead>
            <TableHead className="text-white font-[1000] text-[10px] uppercase text-center">Estado</TableHead>
            <TableHead className="text-white font-[1000] text-[10px] uppercase text-center">Acciones</TableHead>
            <TableHead className="text-white font-[1000] text-[10px] uppercase text-right pr-10">Documento</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {facturas.map((item) => (
            <TableRow key={item.id} className="border-slate-100 hover:bg-slate-50 transition-colors">
              <TableCell className="p-5">
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-full bg-slate-100 flex items-center justify-center text-[#004a99]">
                    <User size={14} />
                  </div>
                  <div>
                    <p className="font-[1000] text-[11px] text-slate-700 uppercase">{item.empleado}</p>
                    <p className="text-[10px] text-slate-400 font-bold">RUC: {item.ruc}</p>
                  </div>
                </div>
              </TableCell>
              <TableCell className="text-center font-black text-slate-700 text-[11px]">S/ {item.monto.toFixed(2)}</TableCell>
              <TableCell>{getEstadoBadge(item.estado)}</TableCell>
              <TableCell>
                <div className="flex justify-center gap-1">
                  <Button 
                    onClick={() => item.fileUrl && window.open(item.fileUrl, '_blank')} 
                    variant="ghost" size="icon" 
                    className={`h-8 w-8 rounded-full ${item.fileUrl ? "text-cyan-600 hover:bg-cyan-50" : "text-slate-300"}`}
                  >
                    <Eye size={16} />
                  </Button>
                  <Button 
                    onClick={() => descargarIndividual(item)} 
                    variant="ghost" size="icon" 
                    className={`h-8 w-8 rounded-full ${item.fileUrl ? "text-green-600 hover:bg-green-50" : "text-slate-300"}`}
                  >
                    <Download size={16} />
                  </Button>
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-orange-500 hover:bg-orange-50 rounded-full"><Edit size={16} /></Button>
                  <Button onClick={() => onDelete(item.id)} variant="ghost" size="icon" className="h-8 w-8 text-red-500 hover:bg-red-50 rounded-full"><Trash2 size={16} /></Button>
                </div>
              </TableCell>
              <TableCell className="pr-6 text-right">
                <Button
                  onClick={() => onUpload(item.id)}
                  className={`rounded-full h-8 w-[130px] text-[9px] font-[1000] uppercase shadow-md transition-all ${
                    item.fileUrl ? "bg-slate-800 text-white" : "bg-[#5b8def] hover:bg-[#4a7ad8]"
                  }`}
                >
                  <Upload className="mr-1.5 h-3 w-3" /> {item.fileUrl ? "Reemplazar" : "Subir Factura"}
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
