import * as React from "react";
import {
  Upload, Eye, Edit, Trash2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { ReciboHonorarios } from "@/types/honorario.types";

interface Props {
  recibos: ReciboHonorarios[];
  onUpload: (id: number) => void;
  onDelete: (id: number) => void;
}

export function HonorariosList({ recibos, onUpload, onDelete }: Props) {
  const getEstadoBadge = (estado: string) => {
    const baseClass = "border-none shadow-none font-[1000] py-1 px-3 rounded-full flex items-center w-fit mx-auto text-[10px]";
    if (estado === "Subido") return <Badge className={`${baseClass} bg-green-100 text-green-700`}><div className="h-1.5 w-1.5 rounded-full bg-green-500 mr-2" /> SUBIDO</Badge>;
    if (estado === "En Proceso") return <Badge className={`${baseClass} bg-blue-100 text-blue-700`}><div className="h-1.5 w-1.5 rounded-full bg-blue-500 mr-2" /> EN PROCESO</Badge>;
    return <Badge className={`${baseClass} bg-orange-100 text-orange-600`}><div className="h-1.5 w-1.5 rounded-full bg-orange-500 mr-2" /> NO SUBIDO</Badge>;
  };

  const handleVerDoc = (fileUrl?: string) => {
    if (fileUrl) {
      window.open(fileUrl, '_blank');
    } else {
      alert("No hay un documento físico vinculado. Sube uno primero para verlo.");
    }
  };

  return (
    <div className="rounded-md overflow-hidden shadow-2xl border border-slate-200 bg-white text-left">
      <Table>
        <TableHeader className="bg-[#0052a1]">
          <TableRow className="border-none">
            <TableHead className="text-white font-[1000] text-[10px] uppercase p-5 tracking-widest text-left">Empleado</TableHead>
            <TableHead className="text-white font-[1000] text-[10px] uppercase text-center tracking-widest">Estado</TableHead>
            <TableHead className="text-white font-[1000] text-[10px] uppercase text-center tracking-widest">Fecha</TableHead>
            <TableHead className="text-white font-[1000] text-[10px] uppercase text-center tracking-widest">Acciones</TableHead>
            <TableHead className="text-white font-[1000] text-[10px] uppercase"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody className="bg-white">
          {recibos.map((recibo) => (
            <TableRow key={recibo.id} className="border-slate-100 hover:bg-slate-50 transition-colors">
              <TableCell className="font-[1000] text-[11px] text-slate-700 p-5 uppercase text-left">{recibo.empleado}</TableCell>
              <TableCell>{getEstadoBadge(recibo.estado)}</TableCell>
              <TableCell className="text-center font-black text-slate-500 text-[11px]">{recibo.fecha}</TableCell>
              <TableCell>
                <div className="flex justify-center gap-2">
                  <Button
                    onClick={() => handleVerDoc(recibo.fileUrl)}
                    variant="ghost"
                    size="icon"
                    className={`h-8 w-8 rounded-full ${recibo.fileUrl ? "text-cyan-600 hover:bg-cyan-50" : "text-slate-300 cursor-not-allowed"}`}
                  >
                    <Eye size={16} />
                  </Button>
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-orange-500 hover:bg-orange-50 rounded-full"><Edit size={16} /></Button>
                  <Button onClick={() => onDelete(recibo.id)} variant="ghost" size="icon" className="h-8 w-8 text-red-500 hover:bg-red-50 rounded-full"><Trash2 size={16} /></Button>
                </div>
              </TableCell>
              <TableCell className="pr-6 text-right">
                <Button
                  onClick={() => onUpload(recibo.id)}
                  className={`rounded-full h-8 w-[125px] text-[9px] font-[1000] uppercase shadow-md transition-all ${recibo.estado === "Subido" ? "bg-slate-800 text-white" : "bg-[#5b8def] hover:bg-[#4a7ad8]"
                    }`}
                >
                  <Upload className="mr-1.5 h-3 w-3" /> {recibo.estado === "Subido" ? "Reemplazar" : "Subir archivo"}
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
