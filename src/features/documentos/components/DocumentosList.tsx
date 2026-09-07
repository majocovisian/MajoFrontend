import { useState } from "react";
import { Clock, Download, Eye, FileText, Loader2, Send, Trash2, UserCircle, UsersRound } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { Documento } from "@/types/documento.types";

interface Props {
  documentos: Documento[];
  onDelete: (id: string) => void;
  canDelete?: boolean;
}

export function DocumentosList({ documentos, onDelete, canDelete = false }: Props) {
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  const handleView = (doc: Documento) => {
    if (doc.url) {
      window.open(doc.url, "_blank");
      return;
    }
    alert("Este documento mock no tiene archivo físico asociado.");
  };

  const handleDownload = async (doc: Documento) => {
    if (!doc.url) {
      alert("No se puede descargar un documento de prueba.");
      return;
    }

    setDownloadingId(doc.id);
    try {
      const response = await fetch(doc.url, { credentials: "include" });
      if (!response.ok) {
        throw new Error(`No se pudo descargar el documento (${response.status})`);
      }

      const blobUrl = URL.createObjectURL(await response.blob());
      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = doc.nombre || "documento";
      link.style.display = "none";
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
    } catch (error) {
      console.error("Error al descargar el documento:", error);
      alert("No se pudo descargar el documento. Inténtalo nuevamente.");
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white text-left shadow-sm dark:border-slate-700 dark:bg-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-6 py-5">
        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.28em] text-[#0061bd]">Repositorio operativo</p>
          <h2 className="mt-1 text-xl font-black uppercase text-slate-900 dark:text-slate-100">Archivos distribuidos</h2>
          <p className="mt-1 text-sm font-medium text-slate-500">
            Documentos enviados por administración y supervisores a sus equipos.
          </p>
        </div>
        <Badge className="rounded-full bg-[#004a99]/10 px-3 py-1 font-black text-[#004a99] hover:bg-[#004a99]/10">
          {documentos.length} registros
        </Badge>
      </div>

      <div className="overflow-x-auto">
        <Table>
          <TableHeader className="bg-slate-50 dark:bg-slate-800/60">
            <TableRow className="border-b border-slate-200 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800">
              <TableHead className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-500">Archivo</TableHead>
              <TableHead className="text-[10px] font-black uppercase tracking-widest text-slate-500">Destino</TableHead>
              <TableHead className="text-[10px] font-black uppercase tracking-widest text-slate-500">Origen</TableHead>
              <TableHead className="text-[10px] font-black uppercase tracking-widest text-slate-500">Área</TableHead>
              <TableHead className="text-[10px] font-black uppercase tracking-widest text-slate-500">Subida</TableHead>
              <TableHead className="pr-6 text-right text-[10px] font-black uppercase tracking-widest text-slate-500">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {documentos.length > 0 ? (
              documentos.map((doc) => (
                <TableRow key={doc.id} className="group border-b border-slate-100 transition-colors hover:bg-[#004a99]/[0.03]">
                  <TableCell className="px-6 py-4">
                    <div className="flex min-w-[260px] items-start gap-3">
                      <div className="rounded-2xl bg-[#004a99]/10 p-2.5 text-[#004a99] transition-transform group-hover:scale-105">
                        <FileText className="h-5 w-5" />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-black text-slate-900 dark:text-slate-100">{doc.nombre}</p>
                        <p className="mt-1 line-clamp-1 text-xs font-medium text-slate-500">{doc.descripcion}</p>
                        <p className="mt-1 text-[10px] font-black uppercase tracking-widest text-slate-400">
                          {doc.tipoArchivo} · {doc.tamano}
                        </p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="min-w-[220px] space-y-2">
                      <div className="flex items-center gap-3">
                        <Avatar className="h-9 w-9 border border-slate-200">
                          <AvatarFallback className="bg-[#004a99] text-[10px] font-black text-white">
                            {doc.supervisor.substring(0, 2).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="text-xs font-black uppercase text-slate-900">{doc.supervisor}</p>
                          <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">{doc.equipo}</p>
                        </div>
                      </div>
                      <Badge className="rounded-full border border-slate-200 bg-white text-[10px] font-black text-slate-600 hover:bg-white">
                        <UsersRound className="mr-1 h-3 w-3" />
                        {doc.destinatarios} empleados
                      </Badge>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1">
                      {doc.subidoPorRol === "admin" ? <Send className="h-3.5 w-3.5 text-[#004a99]" /> : <UserCircle className="h-3.5 w-3.5 text-emerald-600" />}
                      <span className={`text-[10px] font-black uppercase ${doc.subidoPorRol === "admin" ? "text-[#004a99]" : "text-emerald-700"}`}>
                        {doc.subidoPor}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className="rounded-full bg-slate-900 px-3 py-1 text-[9px] font-black uppercase tracking-widest text-white">
                      {doc.area}
                    </span>
                  </TableCell>
                  <TableCell className="text-[10px] font-bold text-slate-500">
                    <div className="flex items-center gap-2">
                      <Clock className="h-3 w-3" />
                      {doc.fecha}
                    </div>
                  </TableCell>
                  <TableCell className="pr-6 text-right">
                    <div className="flex justify-end gap-2">
                      <Button variant="outline" size="icon" onClick={() => handleView(doc)} className="h-9 w-9 rounded-xl border-blue-100 text-[#004a99] hover:bg-[#004a99] hover:text-white">
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button variant="outline" size="icon" onClick={() => void handleDownload(doc)} disabled={downloadingId === doc.id} className="h-9 w-9 rounded-xl border-emerald-100 text-emerald-600 hover:bg-emerald-600 hover:text-white" title="Descargar documento">
                        {downloadingId === doc.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
                      </Button>
                      {canDelete && (
                        <Button variant="outline" size="icon" onClick={() => onDelete(doc.id)} className="h-9 w-9 rounded-xl border-red-100 text-red-500 hover:bg-red-500 hover:text-white">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={6} className="h-40 text-center text-xs font-black uppercase tracking-[0.2em] text-slate-300">
                  No hay archivos con los filtros actuales
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
