import { useEffect, useState } from "react";
import { Clock, Download, Eye, FileText, Loader2, Send, Trash2, UserCircle, UsersRound } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getAvatarUrl } from "@/lib/media";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { Documento } from "@/types/documento.types";
import { TablePagination } from "@/components/shared/TablePagination";

const PAGE_SIZE = 10;

interface Props {
  documentos: Documento[];
  onDelete: (id: string) => void;
  canDelete?: boolean;
}

export function DocumentosList({ documentos, onDelete, canDelete = false }: Props) {
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const totalPages = Math.max(1, Math.ceil(documentos.length / PAGE_SIZE));
  const pageDocumentos = documentos.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [documentos]);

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
    <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white text-left shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-6 py-5 dark:border-slate-800">
        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.28em] text-[#0061bd] dark:text-[#5C9DFF]">Repositorio operativo</p>
          <h2 className="mt-1 text-xl font-black uppercase text-slate-900 dark:text-white">Archivos distribuidos</h2>
          <p className="mt-1 text-sm font-medium text-slate-500 dark:text-slate-400">
            Documentos enviados por administración y supervisores a sus equipos.
          </p>
        </div>
        <Badge className="rounded-full bg-[#004a99]/10 px-3 py-1 font-black text-[#004a99] hover:bg-[#004a99]/10 dark:bg-[#5C9DFF]/20 dark:text-[#5C9DFF] dark:hover:bg-[#5C9DFF]/20">
          {documentos.length} registros
        </Badge>
      </div>

      <div className="overflow-x-auto">
        <Table>
          <TableHeader className="bg-slate-50 dark:bg-slate-800/50">
            <TableRow className="border-b border-slate-200 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800">
              <TableHead className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">Archivo</TableHead>
              <TableHead className="text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">Destino</TableHead>
              <TableHead className="text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">Origen</TableHead>
              <TableHead className="text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">Área</TableHead>
              <TableHead className="text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">Subida</TableHead>
              <TableHead className="pr-6 text-right text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {documentos.length > 0 ? (
              pageDocumentos.map((doc) => (
                <TableRow key={doc.id} className="group border-b border-slate-100 transition-colors hover:bg-[#004a99]/3 dark:border-slate-800 dark:hover:bg-slate-800/50">
                  <TableCell className="px-6 py-4">
                    <div className="flex min-w-65 items-start gap-3">
                      <div className="rounded-2xl bg-[#004a99]/10 p-2.5 text-[#004a99] transition-transform group-hover:scale-105 dark:bg-[#5C9DFF]/20 dark:text-[#5C9DFF]">
                        <FileText className="h-5 w-5" />
                      </div>
                      <div className="min-w-0 max-w-[260px] sm:max-w-[340px]">
                        <p className="truncate text-sm font-black text-slate-900 dark:text-white" title={doc.nombre}>
                          {doc.nombre.length > 45 ? `${doc.nombre.slice(0, 45)}...` : doc.nombre}
                        </p>
                        <p className="mt-1 line-clamp-1 text-xs font-medium text-slate-500 dark:text-slate-400" title={doc.descripcion}>{doc.descripcion}</p>
                        <p className="mt-1 text-[10px] font-black uppercase tracking-widest text-slate-400">
                          {doc.tipoArchivo} · {doc.tamano}
                        </p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="min-w-55 space-y-2">
                      <div className="flex items-center gap-3">
                        <Avatar className="h-9 w-9 border border-slate-200 dark:border-slate-700">
                          {getAvatarUrl(doc.foto) && (
                            <AvatarImage src={getAvatarUrl(doc.foto)!} alt={doc.supervisor} />
                          )}
                          <AvatarFallback className="bg-[#004a99] text-[10px] font-black text-white">
                            {doc.supervisor.substring(0, 2).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="text-xs font-black uppercase text-slate-900 dark:text-white">{doc.supervisor}</p>
                          <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">{doc.equipo}</p>
                        </div>
                      </div>
                      <Badge className="rounded-full border border-slate-200 bg-white text-[10px] font-black text-slate-600 hover:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-800">
                        <UsersRound className="mr-1 h-3 w-3" />
                        {doc.destinatarios} empleados
                      </Badge>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 dark:border-slate-700 dark:bg-slate-800">
                      {doc.subidoPorRol === "admin" ? <Send className="h-3.5 w-3.5 text-[#004a99] dark:text-[#5C9DFF]" /> : <UserCircle className="h-3.5 w-3.5 text-emerald-600" />}
                      <span className={`text-[10px] font-black uppercase ${doc.subidoPorRol === "admin" ? "text-[#004a99] dark:text-[#5C9DFF]" : "text-emerald-700"}`}>
                        {doc.subidoPor}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className="rounded-full bg-slate-900 px-3 py-1 text-[9px] font-black uppercase tracking-widest text-white">
                      {doc.area}
                    </span>
                  </TableCell>
                  <TableCell className="text-[10px] font-bold text-slate-500 dark:text-slate-400">
                    <div className="flex items-center gap-2">
                      <Clock className="h-3 w-3" />
                      {doc.fecha}
                    </div>
                  </TableCell>
                  <TableCell className="pr-6 text-right">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => handleView(doc)}
                        className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-[#004a99] hover:text-white hover:border-[#004a99] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-[#004a99] dark:hover:text-white dark:hover:border-[#004a99]"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => void handleDownload(doc)}
                        disabled={downloadingId === doc.id}
                        title="Descargar documento"
                        className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-emerald-600 hover:text-white hover:border-emerald-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-emerald-600 dark:hover:text-white dark:hover:border-emerald-600"
                      >
                        {downloadingId === doc.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
                      </button>
                      {canDelete && (
                        <button
                          onClick={() => onDelete(doc.id)}
                          className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-red-500 hover:text-white hover:border-red-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-red-500 dark:hover:text-white dark:hover:border-red-500"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={6} className="h-40 text-center text-xs font-black uppercase tracking-[0.2em] text-slate-300 dark:text-slate-600">
                  No hay archivos con los filtros actuales
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <TablePagination
        currentPage={currentPage}
        totalPages={totalPages}
        totalItems={documentos.length}
        pageSize={PAGE_SIZE}
        onPageChange={setCurrentPage}
      />
    </div>
  );
}
