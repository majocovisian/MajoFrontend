"use client";
import * as React from "react";
import { getSocketFacturas, offReconnect } from "@/lib/socket";
import { toast } from "sonner";
import { Download, FileText, Loader2, ReceiptText } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useLayoutSession } from "@/features/layout/hooks/useLayoutSession";
import {
  facturasService,
  urlFactura,
} from "@/features/facturas/services/facturasService";
import type { Factura } from "@/types/factura.types";

interface Props {
  open: boolean;
  onOpenChange: (v: boolean) => void;
}

export function FacturaEmpleadoModal({ open, onOpenChange }: Props) {
  const { user } = useLayoutSession();
  const [factura, setFactura] = React.useState<Factura | null>(null);
  const [isLoading, setIsLoading] = React.useState(false);

  const cargar = React.useCallback(async () => {
    if (!user?.id) return;
    setIsLoading(true);
    try {
      setFactura(await facturasService.getMia(user.id));
    } catch {
      setFactura(null);
    } finally {
      setIsLoading(false);
    }
  }, [user?.id]);

  // 🔔 Tiempo real: cuando el admin sube/reemplaza/elimina MI factura
  // ✅ Usa el pool central (src/lib/socket.ts) - comparte conexión con
  // useFacturas.ts (misma clave "facturas") en vez de abrir una segunda
  // conexión io() propia, y reconecta solo sin límite de intentos.
  React.useEffect(() => {
    const onReconnect = () => cargar();
    const socket = getSocketFacturas(onReconnect);
    if (!socket) return;
    const onFacturaActualizada = (p: any) => {
      if (String(p?.idEmpleado) !== String(user?.id)) return;
      if (p?.action === "ELIMINADA") {
        toast.info("📄 Se eliminó tu factura del sistema.");
        return cargar();
      }
      toast.success(`📄 ${p?.message || `Tu factura de ${p?.periodo} ya está disponible`}`);
      cargar();
    };
    socket.on("factura_actualizada", onFacturaActualizada);
    return () => {
      socket.off("factura_actualizada", onFacturaActualizada);
      offReconnect("facturas", onReconnect);
    };
  }, [cargar, user?.id]);

  React.useEffect(() => {
    if (open) cargar();
  }, [open, cargar]);

  const url = factura?.fileUrl ? urlFactura(factura.fileUrl) : null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-2xl shadow-2xl p-6 overflow-hidden"
        style={{
          width: "min(780px, calc(100vw - 2rem))",
          maxWidth: "min(780px, calc(100vw - 2rem))",
        }}
      >
        <DialogHeader className="border-b border-slate-100 dark:border-slate-700 pb-4">
          <DialogTitle className="text-xl font-black text-[#004a99] dark:text-[#5C9DFF] flex items-center gap-2">
            <ReceiptText size={24} /> Mi Factura de Pago
          </DialogTitle>
          <DialogDescription className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {factura
              ? `${factura.periodo} · cargada por ${factura.subidoPor} el ${factura.fecha}`
              : "Tu factura aparecerá aquí cuando administración la cargue."}
          </DialogDescription>
        </DialogHeader>

        {isLoading ? (
          <div className="flex flex-col items-center justify-center gap-3 py-16">
            <Loader2 className="h-8 w-8 animate-spin text-[#004a99]" />
            <p className="text-xs font-bold text-slate-400">Cargando...</p>
          </div>
        ) : url ? (
          <div className="my-4 w-full max-w-full space-y-3">
            {/* Chip del archivo: trunca sin desbordar */}
            <div className="flex w-full max-w-full items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-4 py-3">
              <div className="flex min-w-0 flex-1 items-center gap-2">
                <FileText size={16} className="shrink-0 text-[#004a99] dark:text-[#5C9DFF]" />
                <p className="truncate text-xs font-bold">
                  {factura?.fileName}
                </p>
              </div>
              <span className="shrink-0 text-[10px] font-black uppercase text-slate-400">
                {factura?.fileSize}
              </span>
            </div>

            {/* PDF embebido: siempre dentro del ancho del modal */}
            <iframe
              src={url}
              title={`Factura ${factura?.periodo}`}
              className="h-[60vh] w-full max-w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800"
            />

            <Button
              asChild
              className="h-10 w-full rounded-full bg-[#004a99] font-black uppercase text-white hover:bg-[#0061bd]"
            >
              <a href={url} download={factura?.fileName}>
                <Download className="mr-2 h-4 w-4" /> Descargar mi factura
              </a>
            </Button>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
            <FileText size={40} className="text-slate-300 dark:text-slate-600" />
            <p className="text-sm font-bold text-slate-500 dark:text-slate-400">
              Aún no tienes ninguna factura subida.
            </p>
            <p className="text-xs text-slate-400 dark:text-slate-500">
              Te avisaremos con una notificación cuando administración cargue
              tu factura del mes.
            </p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}