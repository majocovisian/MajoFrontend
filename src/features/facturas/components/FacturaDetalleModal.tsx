"use client";
import { EtiquetaVendedorVodafone } from "@/components/shared/EtiquetaVendedorVodafone";
import { Download, FileText, UserRound } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  descargarFactura,
  urlFactura,
} from "@/features/facturas/services/facturasService";
import type { Factura } from "@/types/factura.types";

interface Props {
  factura: Factura | null;
  onOpenChange: (open: boolean) => void;
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-800">
      <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
        {label}
      </p>
      <p className="mt-1 break-words text-sm font-black text-slate-800 dark:text-slate-100">
        {value}
      </p>
    </div>
  );
}

export function FacturaDetalleModal({ factura, onOpenChange }: Props) {
  const url = factura?.fileUrl ? urlFactura(factura.fileUrl) : null;

  return (
    <Dialog open={!!factura} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-h-[calc(100vh-2rem)] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 shadow-2xl dark:border-slate-700 dark:bg-slate-900 dark:text-white"
        style={{
          width: "min(1000px, calc(100vw - 2rem))",
          maxWidth: "min(1000px, calc(100vw - 2rem))",
        }}
      >
        {factura && (
          <>
            <DialogHeader className="border-b border-slate-100 pb-4 text-left dark:border-slate-700">
              <div className="flex flex-wrap items-center justify-between gap-3 pr-8">
                <DialogTitle className="text-xl font-black uppercase text-[#004a99] dark:text-[#5C9DFF]">
                  Vista previa de factura
                </DialogTitle>
                <Badge className="rounded-full bg-[#004a99]/10 px-3 py-1 font-black text-[#004a99] hover:bg-[#004a99]/10 dark:bg-[#5C9DFF]/20 dark:text-[#5C9DFF]">
                  {factura.periodo}
                </Badge>
              </div>
              <DialogDescription className="text-xs text-slate-500 dark:text-slate-400">
                Documento de pago cargado por administración.
              </DialogDescription>
            </DialogHeader>

            <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
              <aside className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#004a99] text-white">
                    <UserRound className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <h2 className="truncate text-base font-black uppercase">
                      {factura.empleado}
                    </h2>
                    <EtiquetaVendedorVodafone id={factura.trabajadorId} />
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                      {factura.rol}
                    </p>
                  </div>
                </div>
                <div className="space-y-2">
                  <Info label="Área" value={factura.area} />
                  <Info label="RUC" value={factura.ruc} />
                  <Info label="Estado" value={factura.estado} />
                  <Info label="Fecha de carga" value={factura.fecha} />
                  <Info
                    label="Archivo"
                    value={factura.fileName ?? "No disponible"}
                  />
                  <Info
                    label="Peso"
                    value={factura.fileSize ?? "No disponible"}
                  />
                </div>
                {url && (
                  <Button
                    onClick={() => void descargarFactura(factura)}
                    className="w-full rounded-full bg-[#004a99] font-black uppercase text-white hover:bg-[#0061bd]"
                  >
                    <Download className="mr-2 h-4 w-4" />
                    Descargar factura
                  </Button>
                )}
              </aside>

              <section className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-700">
                <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 dark:border-slate-700">
                  <h3 className="truncate text-sm font-black uppercase">
                    {factura.fileName ?? "Sin archivo"}
                  </h3>
                  <FileText className="h-4 w-4 shrink-0 text-[#004a99] dark:text-[#5C9DFF]" />
                </div>
                {url && (
                  <iframe
                    src={url}
                    title={`Factura ${factura.periodo}`}
                    className="h-[60vh] w-full bg-slate-100 dark:bg-slate-800"
                  />
                )}
              </section>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
