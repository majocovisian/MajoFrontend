import { useEffect, useState } from "react";
import {
  Download,
  Eye,
  FileText,
  Replace,
  Trash2,
  Upload,
  UserRound,
} from "lucide-react";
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
import { TablePagination } from "@/components/shared/TablePagination";

const PAGE_SIZE = 10;

const BACKEND_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace("/api", "") ||
  "https://api.majocovisian.es";

interface Props {
  recibos: ReciboHonorarios[];
  onUpload: (id: number) => void;
  onDelete: (id: string) => void;
}

export function HonorariosList({ recibos, onUpload, onDelete }: Props) {
  const [currentPage, setCurrentPage] = useState(1);
  const totalPages = Math.max(1, Math.ceil(recibos.length / PAGE_SIZE));
  const pageRecibos = recibos.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [recibos]);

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
    <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white text-left shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-6 py-5 dark:border-slate-800">
        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.28em] text-[#0061bd] dark:text-[#5C9DFF]">
            Control mensual
          </p>
          <h2 className="mt-1 text-xl font-black uppercase text-slate-900 dark:text-white">
            Recibos de empleados
          </h2>
          <p className="mt-1 text-sm font-medium text-slate-500 dark:text-slate-400">
            Administra recibos de empleados, practicantes y supervisores.
          </p>
        </div>
        <div className="rounded-full bg-[#004a99]/10 px-3 py-1 font-black text-[#004a99] dark:bg-[#5C9DFF]/20 dark:text-[#5C9DFF]">
          {recibos.length} registros
        </div>
      </div>

      <div className="overflow-x-auto">
        <Table>
          <TableHeader className="bg-slate-50 dark:bg-slate-800/50">
            <TableRow className="border-b border-slate-200 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800">
              <TableHead className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">
                Empleado
              </TableHead>
              <TableHead className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">
                Periodo
              </TableHead>
              <TableHead className="px-6 py-4 text-center text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">
                Estado
              </TableHead>
              <TableHead className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">
                Archivo
              </TableHead>
              <TableHead className="px-6 py-4 text-center text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">
                Acciones
              </TableHead>
              <TableHead className="px-6 py-4 text-center text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">
                Subir / Reemplazar
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {pageRecibos.map((recibo) => (
              <TableRow
                key={recibo.id}
                className="group border-b border-slate-100 transition-colors hover:bg-[#004a99]/3 dark:border-slate-800 dark:hover:bg-slate-800/50"
              >
                <TableCell className="px-6 py-4">
                  <div className="flex min-w-65 items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#004a99]/10 text-[#004a99] overflow-hidden dark:bg-[#5C9DFF]/20 dark:text-[#5C9DFF]">
                      {recibo.fotoPerfil ? (
                        <ImageWithFallback
                          src={`${BACKEND_URL}${recibo.fotoPerfil}`}
                          alt={recibo.empleado}
                          fallbackIcon={<UserRound className="h-5 w-5" />}
                        />
                      ) : (
                        <UserRound className="h-5 w-5" />
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-black uppercase text-slate-900 dark:text-white">
                        {recibo.empleado}
                      </p>
                      <p className="mt-1 text-[10px] font-black uppercase tracking-widest text-slate-400">
                        {recibo.rol}
                      </p>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="px-6 py-4 text-xs font-black text-slate-700 dark:text-slate-300">
                  {recibo.periodo}
                </TableCell>
                <TableCell className="px-6 py-4 text-center">
                  <EstadoBadge estado={recibo.estado} />
                </TableCell>
                <TableCell className="px-6 py-4">
                  {recibo.fileName ? (
                    <div className="min-w-55">
                      <p className="flex items-center gap-2 truncate text-xs font-black text-slate-800 dark:text-slate-200">
                        <FileText className="h-4 w-4 text-[#004a99] dark:text-[#5C9DFF]" />
                        {recibo.fileName}
                      </p>
                      <p className="mt-1 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                        {recibo.fecha} {recibo.hora && `• ${recibo.hora}`}
                      </p>
                    </div>
                  ) : (
                    <span className="text-xs font-bold text-slate-400">
                      Sin archivo cargado
                    </span>
                  )}
                </TableCell>
                <TableCell className="px-6 py-4">
                  <div className="flex justify-center gap-2">
                    <button
                      onClick={() => handleView(recibo)}
                      disabled={!recibo.reciboId}
                      className={`flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-[#004a99] hover:text-white hover:border-[#004a99] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-[#004a99] dark:hover:text-white dark:hover:border-[#004a99] ${
                        !recibo.reciboId ? "cursor-not-allowed opacity-40" : ""
                      }`}
                    >
                      <Eye size={16} />
                    </button>
                    <button
                      onClick={() => handleDownload(recibo)}
                      disabled={!recibo.reciboId}
                      className={`flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-emerald-600 hover:text-white hover:border-emerald-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-emerald-600 dark:hover:text-white dark:hover:border-emerald-600 ${
                        !recibo.reciboId ? "cursor-not-allowed opacity-40" : ""
                      }`}
                    >
                      <Download size={16} />
                    </button>
                    <button
                      onClick={() => onDelete(recibo.id)}
                      disabled={!recibo.reciboId}
                      className={`flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-red-500 hover:text-white hover:border-red-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-red-500 dark:hover:text-white dark:hover:border-red-500 ${
                        !recibo.reciboId ? "cursor-not-allowed opacity-40" : ""
                      }`}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </TableCell>
                <TableCell className="px-6 py-4 text-center">
                  <button
                    onClick={() => onUpload(recibo.empleadoId)}
                    className={`flex h-9 items-center rounded-full px-4 text-[10px] font-black uppercase shadow-sm transition-colors ${
                      recibo.reciboId
                        ? "bg-slate-900 text-white hover:bg-slate-700 dark:bg-slate-700 dark:hover:bg-slate-600"
                        : "bg-[#004a99] text-white hover:bg-[#0061bd]"
                    }`}
                  >
                    {recibo.reciboId ? (
                      <Replace className="mr-2 h-3.5 w-3.5" />
                    ) : (
                      <Upload className="mr-2 h-3.5 w-3.5" />
                    )}
                    {recibo.reciboId ? "Reemplazar" : "Subir"}
                  </button>
                </TableCell>
              </TableRow>
            ))}
            {recibos.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="h-40 text-center text-xs font-black uppercase tracking-[0.2em] text-slate-300 dark:text-slate-600"
                >
                  No hay recibos con los filtros actuales
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <TablePagination
        currentPage={currentPage}
        totalPages={totalPages}
        totalItems={recibos.length}
        pageSize={PAGE_SIZE}
        onPageChange={setCurrentPage}
      />
    </div>
  );
}

function ImageWithFallback({
  src,
  alt,
  fallbackIcon,
}: {
  src: string;
  alt: string;
  fallbackIcon: React.ReactNode;
}) {
  const [error, setError] = useState(false);

  if (error) {
    return <>{fallbackIcon}</>;
  }

  return (
    <img
      src={src}
      alt={alt}
      className="h-full w-full object-cover"
      onError={() => setError(true)}
    />
  );
}

type EstadoHonorario = ReciboHonorarios["estado"];

const ESTADO_STYLES: Record<EstadoHonorario, { bg: string; text: string }> = {
  Subido: { bg: "#22c55e", text: "#ffffff" },
  Reemplazado: { bg: "#3b82f6", text: "#ffffff" },
  "No subido": { bg: "#f59e0b", text: "#ffffff" },
};

function EstadoBadge({ estado }: { estado: EstadoHonorario }) {
  const style = ESTADO_STYLES[estado];
  return (
    <div
      style={{ backgroundColor: style.bg, color: style.text }}
      className="inline-flex items-center rounded-full px-3 py-1 text-[10px] font-black uppercase tracking-wider"
    >
      {estado}
    </div>
  );
}
