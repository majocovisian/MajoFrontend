import * as React from "react";
import { 
  FileText, Clock, Download, Eye, Trash2, UserCircle 
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Documento } from "@/types/documento.types";

interface Props {
  documentos: Documento[];
  onDelete: (id: string) => void;
}

export function DocumentosList({ documentos, onDelete }: Props) {
  const handleView = (doc: any) => {
    const url = (doc as any).url;
    if (url) {
      window.open(url, '_blank');
    } else {
      alert("Este es un documento de prueba (mock) y no tiene un archivo físico asociado.");
    }
  };

  const handleDownload = (doc: any) => {
    const url = (doc as any).url;
    if (url) {
      const link = document.createElement('a');
      link.href = url;
      link.download = doc.nombre;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } else {
      alert("No se puede descargar un documento de prueba.");
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl p-8 overflow-hidden text-left">
      <Table>
        <TableHeader className="bg-slate-50/50">
          <TableRow className="hover:bg-transparent border-b border-slate-200">
            <TableHead className="font-[900] text-slate-900 py-4 px-8 uppercase text-[11px] tracking-widest">Archivo</TableHead>
            <TableHead className="font-[900] text-slate-900 uppercase text-[11px] tracking-widest">Supervisor</TableHead>
            <TableHead className="font-[900] text-slate-900 text-center uppercase text-[11px] tracking-widest">Subido por</TableHead>
            <TableHead className="font-[900] text-slate-900 uppercase text-[11px] tracking-widest">Área</TableHead>
            <TableHead className="font-[900] text-slate-900 uppercase text-[11px] tracking-widest">Subida</TableHead>
            <TableHead className="text-right font-[900] text-slate-900 pr-10 uppercase text-[11px] tracking-widest">Acciones</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {documentos.length > 0 ? (
            documentos.map((doc: any) => (
              <TableRow key={doc.id} className="group hover:bg-blue-50/20 transition-all border-b border-slate-100">
                <TableCell className="py-4 px-8">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-blue-50 rounded-xl text-blue-500 group-hover:scale-110 transition-transform">
                      <FileText className="h-5 w-5" />
                    </div>
                    <span className="font-bold text-slate-800 tracking-tight">{doc.nombre}</span>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Avatar className="h-9 w-9 border-2 border-white shadow-sm">
                      <AvatarImage src={doc.foto} />
                      <AvatarFallback className="bg-[#00a3e0] text-white font-bold text-[10px]">{doc.supervisor.substring(0,2).toUpperCase()}</AvatarFallback>
                    </Avatar>
                    <span className="text-[11px] font-bold text-slate-600 leading-tight uppercase w-32">{doc.supervisor}</span>
                  </div>
                </TableCell>
                <TableCell className="text-center">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-slate-100 shadow-sm">
                    <UserCircle className={`h-3.5 w-3.5 ${doc.subidoPor === 'Keneth David' ? 'text-blue-500' : 'text-slate-400'}`} />
                    <span className={`text-[9px] font-black uppercase tracking-tighter ${doc.subidoPor === 'Keneth David' ? 'text-[#00a3e0]' : 'text-slate-500'}`}>
                      {doc.subidoPor || "Supervisor"}
                    </span>
                  </div>
                </TableCell>
                <TableCell><span className="px-3 py-1 rounded-full bg-slate-900 text-[9px] font-black uppercase text-white tracking-widest">{doc.area}</span></TableCell>
                <TableCell className="text-slate-400 font-bold text-[10px]"><div className="flex items-center gap-2 tracking-tighter"><Clock className="h-3 w-3" /> {doc.fecha}</div></TableCell>
                <TableCell className="text-right pr-10">
                  <div className="flex justify-end gap-2.5">
                    <Button variant="outline" size="icon" onClick={() => handleView(doc)} className="h-10 w-10 text-blue-500 border-blue-100 hover:bg-blue-500 hover:text-white rounded-xl transition-all shadow-sm">
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button variant="outline" size="icon" onClick={() => handleDownload(doc)} className="h-10 w-10 text-green-600 border-green-100 hover:bg-green-600 hover:text-white rounded-xl transition-all shadow-sm">
                      <Download className="h-4 w-4" />
                    </Button>
                    <Button variant="outline" size="icon" onClick={() => onDelete(doc.id)} className="h-10 w-10 text-red-500 border-red-100 hover:bg-red-500 hover:text-white rounded-xl transition-all shadow-sm">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={6} className="h-40 text-center font-black text-slate-300 uppercase tracking-[0.2em] text-xs">No hay registros disponibles</TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}
