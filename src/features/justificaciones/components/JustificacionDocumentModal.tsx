"use client";
import * as React from "react";
import {
  CalendarDays,
  Download,
  ExternalLink,
  FileText,
  UserRound,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { BACKEND_URL } from "@/lib/config";
import type { Justificacion } from "@/types/justificacion.types";
import { etiquetaEstado } from "@/types/justificacion.types";

// ✅ INTERFAZ Props DEFINIDA ANTES DE USARLA
interface Props {
  isOpen: boolean;
  onClose: () => void;
  justificacion: Justificacion | null;
}

const resolverUrlArchivo = (ruta: string | null): string | null =>
  ruta ? `${BACKEND_URL}${ruta.startsWith("/") ? "" : "/"}${ruta}` : null;

const esImagen = (nombre: string | null): boolean =>
  !!nombre && /\.(png|jpe?g|gif|webp|bmp)$/i.test(nombre);

const esPdf = (nombre: string | null): boolean =>
  !!nombre && /\.pdf$/i.test(nombre);

function getAuthToken(): string {
  if (typeof window === "undefined") return "";
  try {
    const raw = localStorage.getItem("authUser");
    if (!raw) return "";
    const parsed = JSON.parse(raw);
    return parsed?.token ?? "";
  } catch {
    return "";
  }
}

function obtenerExtension(nombreArchivo: string): string {
  const match = nombreArchivo.match(/\.[^.]+$/);
  return match ? match[0] : "";
}

function construirNombreDescarga(justificacion: Justificacion): string {
  const nombreEmpleado = justificacion.empleado
    .toUpperCase()
    .replace(/\s+/g, "_")
    .replace(/[^A-Z0-9_ÑÁÉÍÓÚÜ]/g, "");
  const fechaInicio = justificacion.fechaInicio.replace(/\//g, "-");
  const extension = obtenerExtension(justificacion.documento.originalName);
  return `JUSTIFICACION_${nombreEmpleado}_${fechaInicio}${extension}`;
}

export async function downloadJustificacionPdf(justificacion: Justificacion) {
  if (!justificacion.documento.tieneArchivo || !justificacion.documento.url)
    return;
  const url = resolverUrlArchivo(justificacion.documento.url);
  if (!url) return;

  try {
    const token = getAuthToken();
    const res = await fetch(url, {
      credentials: "include",
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    if (!res.ok) throw new Error(`Error HTTP: ${res.status}`);
    const blob = await res.blob();
    const blobUrl = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = blobUrl;
    link.download = construirNombreDescarga(justificacion);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(blobUrl);
  } catch (err) {
    console.error("Error al descargar el documento:", err);
    const link = document.createElement("a");
    link.href = url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    document.body.appendChild(link);
    link.click();
    link.remove();
  }
}

export function openJustificacionPdf(justificacion: Justificacion) {
  if (!justificacion.documento.tieneArchivo || !justificacion.documento.url)
    return;
  const url = resolverUrlArchivo(justificacion.documento.url);
  if (url) window.open(url, "_blank", "noopener,noreferrer");
}

// ✅ AHORA Props ESTÁ DEFINIDO ANTES
export function JustificacionDocumentModal({
  isOpen,
  onClose,
  justificacion,
}: Props) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="w-[min(1120px,calc(100vw-2rem))]! max-w-[min(1120px,calc(100vw-2rem))]! overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl p-0 sm:max-w-[min(1120px,calc(100vw-2rem))]! dark:border-slate-700 dark:bg-slate-900">
        <DialogHeader className="border-b border-slate-100 bg-slate-50 px-6 py-4 text-left dark:border-slate-700 dark:bg-slate-900">
          <DialogTitle className="flex items-center gap-2 text-lg font-black uppercase tracking-wide text-[#004a99] dark:text-[#5C9DFF]">
            <FileText size={20} />
            Vista previa del documento
          </DialogTitle>
          <DialogDescription className="text-slate-500 dark:text-slate-400">
            Revisión del documento adjunto a la justificación.
          </DialogDescription>
        </DialogHeader>
        {justificacion && (
          <div className="grid max-h-[calc(92vh-96px)] min-h-155 grid-cols-1 overflow-y-auto lg:grid-cols-[320px_minmax(0,1fr)] lg:overflow-hidden">
            <aside className="border-b border-slate-200 bg-white p-5 lg:border-b-0 lg:border-r dark:border-slate-800 dark:bg-slate-900">
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                Empleado
              </p>
              <h3 className="mt-1 text-sm font-black uppercase text-slate-900 dark:text-white">
                {justificacion.empleado}
              </h3>
              <div className="mt-5 grid gap-3 text-xs">
                <Info
                  label="Archivo"
                  value={
                    justificacion.documento.tieneArchivo
                      ? justificacion.documento.originalName
                      : "Sin documento adjunto"
                  }
                />
                <Info label="Tipo de solicitud" value={justificacion.tipo} />
                <Info label="Periodo" value={justificacion.fechas} />
                <Info
                  label="Estado"
                  value={etiquetaEstado[justificacion.estado as keyof typeof etiquetaEstado]}
                />
              </div>
              <div className="mt-6 grid gap-2">
                <Button
                  className="h-10 rounded-xl bg-[#004a99] text-xs font-black uppercase text-white hover:bg-[#0061bd] disabled:opacity-40"
                  onClick={() => openJustificacionPdf(justificacion)}
                  disabled={!justificacion.documento.tieneArchivo}
                >
                  <ExternalLink size={15} />
                  Abrir en ventana
                </Button>
                <Button
                  variant="outline"
                  className="h-10 rounded-xl text-xs font-black uppercase disabled:opacity-40"
                  onClick={() => downloadJustificacionPdf(justificacion)}
                  disabled={!justificacion.documento.tieneArchivo}
                >
                  <Download size={15} />
                  Descargar archivo
                </Button>
              </div>
            </aside>
            <div className="min-w-0 bg-slate-100 p-4 dark:bg-slate-950 lg:overflow-y-auto">
              <DocumentPreview justificacion={justificacion} />
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

function DocumentPreview({ justificacion }: { justificacion: Justificacion }) {
  const { documento } = justificacion;
  const urlAbsoluta = resolverUrlArchivo(documento.url);
  if (!documento.tieneArchivo || !urlAbsoluta) {
    return (
      <article className="mx-auto flex min-h-140 max-w-190 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-center shadow-sm dark:border-slate-700 dark:bg-slate-900">
        <FileText size={40} className="text-slate-300" />
        <p className="mt-4 text-sm font-black uppercase tracking-wide text-slate-400">
          Sin documento adjunto
        </p>
        <p className="mt-1 text-xs text-slate-400">
          Esta justificación no tiene archivo asociado.
        </p>
      </article>
    );
  }
  return (
    <article className="mx-auto min-h-140 max-w-190 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-5 dark:border-slate-800">
        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.22em] text-[#0061bd]">
            Majo Covisian Group
          </p>
          <h4 className="mt-2 text-2xl font-black uppercase leading-tight text-[#004a99]">
            Documento de Justificación
          </h4>
          <p className="mt-1 text-sm font-medium text-slate-500 dark:text-slate-400">
            {documento.originalName}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-right dark:border-slate-700 dark:bg-slate-800">
          <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">
            Estado
          </p>
          <p className="mt-1 text-xs font-black uppercase text-slate-900 dark:text-white">
            {etiquetaEstado[justificacion.estado as keyof typeof etiquetaEstado]}
          </p>
        </div>
      </div>
      <div className="mt-5 grid gap-3 md:grid-cols-2">
        <PreviewField
          icon={UserRound}
          label="Empleado"
          value={justificacion.empleado}
        />
        <PreviewField label="Tipo de solicitud" value={justificacion.tipo} />
        <PreviewField
          label="Solicita"
          value={justificacion.supervisor || "Supervisor"}
        />
        <PreviewField
          icon={CalendarDays}
          label="Periodo"
          value={justificacion.fechas}
        />
        <PreviewField label="Archivo" value={documento.originalName} />
      </div>
      <section className="mt-5 rounded-2xl border border-slate-100 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/50">
        <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
          Detalle presentado
        </p>
        <p className="mt-2 text-sm font-medium leading-6 text-slate-700 dark:text-slate-200">
          {justificacion.casoDetalle}
        </p>
      </section>
      <section className="mt-4 overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800">
        {esPdf(documento.originalName) ? (
          <iframe
            src={urlAbsoluta}
            title="Vista previa del documento"
            className="h-105 w-full bg-white"
          />
        ) : esImagen(documento.originalName) ? (
          <div className="flex items-center justify-center bg-slate-50 p-4 dark:bg-slate-900">
            <img
              src={urlAbsoluta}
              alt={documento.originalName}
              className="max-h-105 w-auto rounded object-contain"
            />
          </div>
        ) : (
          <div className="flex min-h-50 flex-col items-center justify-center bg-slate-50 p-6 text-center dark:bg-slate-900">
            <FileText size={32} className="text-slate-300 dark:text-slate-600" />
            <p className="mt-3 text-xs font-bold uppercase tracking-wide text-slate-400">
              Vista previa no disponible para este tipo de archivo
            </p>
            <Button
              variant="outline"
              size="sm"
              className="mt-3 rounded-xl text-[10px] font-black uppercase"
              onClick={() => downloadJustificacionPdf(justificacion)}
            >
              <Download size={14} />
              Descargar para ver
            </Button>
          </div>
        )}
      </section>
      {justificacion.comentarioAdmin && (
        <section className="mt-4 rounded-2xl border border-[#004a99]/20 bg-[#004a99]/5 p-4 dark:border-[#5C9DFF]/20 dark:bg-[#5C9DFF]/10">
          <p className="text-[10px] font-black uppercase tracking-widest text-[#004a99] dark:text-[#5C9DFF]">
            Comentario admin
          </p>
          <p className="mt-2 text-sm font-semibold leading-6 text-slate-700 dark:text-slate-200">
            {justificacion.comentarioAdmin}
          </p>
        </section>
      )}
    </article>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-800">
      <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">
        {label}
      </p>
      <p className="mt-1 wrap-break-word text-xs font-bold text-slate-700 dark:text-slate-200">
        {value}
      </p>
    </div>
  );
}

function PreviewField({
  icon: Icon,
  label,
  value,
}: {
  icon?: React.ComponentType<{ size?: number; className?: string }>;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
      <p className="flex items-center gap-1.5 text-[9px] font-black uppercase tracking-widest text-slate-400">
        {Icon && <Icon size={12} />}
        {label}
      </p>
      <p className="mt-1 wrap-break-word text-xs font-bold text-slate-800 dark:text-slate-100">
        {value}
      </p>
    </div>
  );
}