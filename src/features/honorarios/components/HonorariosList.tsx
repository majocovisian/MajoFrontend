import {
  Download,
  Eye,
  FileText,
  Replace,
  Trash2,
  Upload,
  UserRound,
} from "lucide-react";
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
import { honorariosService } from "../services/honorariosService";
import type { ReciboHonorarios } from "../services/honorariosService";

interface Props {
  recibos: ReciboHonorarios[];
  onUpload: (id: number) => void;
  onDelete: (id: string) => void;
}

export function HonorariosList({ recibos, onUpload, onDelete }: Props) {
  const handleView = (recibo: ReciboHonorarios) => {
    if (!recibo.reciboId) {
      alert("Aún no hay recibo cargado para esta persona.");
      return;
    }
    honorariosService.verRecibo(recibo.reciboId);
  };

  const handleDownload = (recibo: ReciboHonorarios) => {
    if (!recibo.reciboId) {
      alert("Aún no hay recibo para descargar.");
      return;
    }
    honorariosService.descargarRecibo(
      recibo.reciboId,
      recibo.fileName || undefined,
    );
  };

  return (
    <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white text-left shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-6 py-5">
        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.28em] text-[#0061bd]">
            Control mensual
          </p>
          <h2 className="mt-1 text-xl font-black uppercase text-slate-900">
            Recibos de empleados
          </h2>
          <p className="mt-1 text-sm font-medium text-slate-500">
            Administra recibos de empleados, practicantes y supervisores.
          </p>
        </div>
        <Badge className="rounded-full bg-[#004a99]/10 px-3 py-1 font-black text-[#004a99] hover:bg-[#004a99]/10">
          {recibos.length} registros
        </Badge>
      </div>

      <div className="overflow-x-auto">
        <Table>
          <TableHeader className="bg-slate-50">
            <TableRow className="border-b border-slate-200 hover:bg-slate-50">
              <TableHead className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-500">
                Empleado
              </TableHead>
              <TableHead className="text-[10px] font-black uppercase tracking-widest text-slate-500">
                Periodo
              </TableHead>
              <TableHead className="text-center text-[10px] font-black uppercase tracking-widest text-slate-500">
                Estado
              </TableHead>
              <TableHead className="text-[10px] font-black uppercase tracking-widest text-slate-500">
                Archivo
              </TableHead>
              <TableHead className="text-right text-[10px] font-black uppercase tracking-widest text-slate-500">
                Acciones
              </TableHead>
              <TableHead className="pr-6 text-right text-[10px] font-black uppercase tracking-widest text-slate-500">
                Subir / Reemplazar
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {recibos.map((recibo) => (
              <TableRow
                key={recibo.id}
                className="group border-b border-slate-100 transition-colors hover:bg-[#004a99]/3"
              >
                <TableCell className="px-6 py-4">
                  <div className="flex min-w-65 items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#004a99]/10 text-[#004a99]">
                      <UserRound className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-sm font-black uppercase text-slate-900">
                        {recibo.empleado}
                      </p>
                      <p className="mt-1 text-[10px] font-black uppercase tracking-widest text-slate-400">
                        {recibo.rol}
                      </p>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="text-xs font-black text-slate-700">
                  {recibo.periodo}
                </TableCell>
                <TableCell className="text-center">
                  {getEstadoBadge(recibo.estado)}
                </TableCell>
                <TableCell>
                  {recibo.fileName ? (
                    <div className="min-w-55">
                      <p className="flex items-center gap-2 truncate text-xs font-black text-slate-800">
                        <FileText className="h-4 w-4 text-[#004a99]" />
                        {recibo.fileName}
                      </p>
                      <p className="mt-1 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                        {recibo.fecha}
                      </p>
                    </div>
                  ) : (
                    <span className="text-xs font-bold text-slate-400">
                      Sin archivo cargado
                    </span>
                  )}
                </TableCell>
                <TableCell>
                  <div className="flex justify-end gap-2">
                    <Button
                      onClick={() => handleView(recibo)}
                      variant="outline"
                      size="icon"
                      className={`h-9 w-9 rounded-xl ${
                        recibo.reciboId
                          ? "border-blue-100 text-[#004a99] hover:bg-[#004a99] hover:text-white"
                          : "cursor-not-allowed text-slate-300"
                      }`}
                    >
                      <Eye size={16} />
                    </Button>
                    <Button
                      onClick={() => handleDownload(recibo)}
                      variant="outline"
                      size="icon"
                      className={`h-9 w-9 rounded-xl ${
                        recibo.reciboId
                          ? "border-emerald-100 text-emerald-600 hover:bg-emerald-600 hover:text-white"
                          : "cursor-not-allowed text-slate-300"
                      }`}
                    >
                      <Download size={16} />
                    </Button>
                    <Button
                      onClick={() => onDelete(recibo.id)}
                      variant="outline"
                      size="icon"
                      className={`h-9 w-9 rounded-xl ${
                        recibo.reciboId
                          ? "border-red-100 text-red-500 hover:bg-red-500 hover:text-white"
                          : "cursor-not-allowed text-slate-300"
                      }`}
                      disabled={!recibo.reciboId}
                    >
                      <Trash2 size={16} />
                    </Button>
                  </div>
                </TableCell>
                <TableCell className="pr-6 text-right">
                  <Button
                    onClick={() => onUpload(recibo.empleadoId)}
                    className={`h-9 rounded-full px-4 text-[10px] font-black uppercase shadow-sm ${
                      recibo.reciboId
                        ? "bg-slate-900 text-white hover:bg-slate-700"
                        : "bg-[#004a99] text-white hover:bg-[#0061bd]"
                    }`}
                  >
                    {recibo.reciboId ? (
                      <Replace className="mr-2 h-3.5 w-3.5" />
                    ) : (
                      <Upload className="mr-2 h-3.5 w-3.5" />
                    )}
                    {recibo.reciboId ? "Reemplazar" : "Subir"}
                  </Button>
                </TableCell>
              </TableRow>
            ))}
            {recibos.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="h-40 text-center text-xs font-black uppercase tracking-[0.2em] text-slate-300"
                >
                  No hay recibos con los filtros actuales
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

function getEstadoBadge(estado: ReciboHonorarios["estado"]) {
  if (estado === "Subido") {
    return (
      <Badge className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[10px] font-black text-emerald-700 hover:bg-emerald-50">
        Subido
      </Badge>
    );
  }
  if (estado === "Reemplazado") {
    return (
      <Badge className="rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-[10px] font-black text-blue-700 hover:bg-blue-50">
        Reemplazado
      </Badge>
    );
  }
  return (
    <Badge className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-[10px] font-black text-amber-700 hover:bg-amber-50">
      No subido
    </Badge>
  );
}
