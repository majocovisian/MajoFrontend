"use client";

import * as React from "react";
import { CalendarDays, Download, ExternalLink, FileText, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { Justificacion } from "@/types/justificacion.types";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  justificacion: Justificacion | null;
}

function escapePdfText(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\x20-\x7E]/g, "")
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)");
}

function buildPdfBlob(justificacion: Justificacion) {
  return new Blob([buildPdfContent(justificacion)], { type: "application/pdf" });
}

function buildPdfContent(justificacion: Justificacion) {
  const lines = [
    "MAJO COVISIAN GROUP",
    "Vista previa de justificacion",
    `Empleado: ${justificacion.empleado}`,
    `Codigo: ${justificacion.codigo}`,
    `Departamento: ${justificacion.dept}`,
    `Tipo: ${justificacion.tipo}`,
    `Estado: ${justificacion.estado}`,
    `Periodo: ${justificacion.fechaInicio} - ${justificacion.fechaFin}`,
    `Archivo original: ${justificacion.documento.originalName}`,
    `Tipo original: ${justificacion.documento.mimeType}`,
    `Detalle: ${justificacion.casoDetalle}`,
    `Documento: ${justificacion.documento.previewText}`,
  ];

  const textOperators = lines
    .map((line, index) => `BT /F1 ${index < 2 ? 16 : 10} Tf 54 ${760 - index * 26} Td (${escapePdfText(line)}) Tj ET`)
    .join("\n");

  const stream = `${textOperators}\n`;
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    `<< /Length ${stream.length} >>\nstream\n${stream}endstream`,
  ];

  let pdf = "%PDF-1.4\n";
  const offsets = [0];

  objects.forEach((object, index) => {
    offsets.push(pdf.length);
    pdf += `${index + 1} 0 obj\n${object}\nendobj\n`;
  });

  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += "0000000000 65535 f \n";
  offsets.slice(1).forEach((offset) => {
    pdf += `${String(offset).padStart(10, "0")} 00000 n \n`;
  });
  pdf += `trailer << /Size ${objects.length + 1} /Root 1 0 R >>\n`;
  pdf += `startxref\n${xrefOffset}\n%%EOF`;

  return pdf;
}

function getPdfFileName(justificacion: Justificacion) {
  const baseName = justificacion.documento.originalName.replace(/\.[^.]+$/, "");
  return `${baseName || `justificacion-${justificacion.id}`}.pdf`;
}

export function downloadJustificacionPdf(justificacion: Justificacion) {
  const url = URL.createObjectURL(buildPdfBlob(justificacion));
  const link = document.createElement("a");
  link.href = url;
  link.download = getPdfFileName(justificacion);
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export function openJustificacionPdf(justificacion: Justificacion) {
  const url = URL.createObjectURL(buildPdfBlob(justificacion));
  window.open(url, "_blank", "noopener,noreferrer");
  window.setTimeout(() => URL.revokeObjectURL(url), 30000);
}

export function JustificacionDocumentModal({ isOpen, onClose, justificacion }: Props) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="!w-[min(1120px,calc(100vw-2rem))] !max-w-[min(1120px,calc(100vw-2rem))] overflow-hidden rounded-md p-0 sm:!max-w-[min(1120px,calc(100vw-2rem))]">
        <DialogHeader className="border-b border-slate-200 bg-slate-50 px-6 py-4 text-left dark:border-slate-800 dark:bg-slate-900">
          <DialogTitle className="flex items-center gap-2 text-lg font-black uppercase tracking-wide text-[#004a99] dark:text-blue-200">
            <FileText size={20} />
            Vista previa del documento
          </DialogTitle>
          <DialogDescription>
            El archivo original se normaliza como PDF para revision, apertura y descarga administrativa.
          </DialogDescription>
        </DialogHeader>

        {justificacion && (
          <div className="grid max-h-[calc(92vh-96px)] min-h-[620px] grid-cols-1 overflow-y-auto lg:grid-cols-[320px_minmax(0,1fr)] lg:overflow-hidden">
            <aside className="border-b border-slate-200 bg-white p-5 lg:border-b-0 lg:border-r dark:border-slate-800 dark:bg-slate-950">
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Empleado</p>
              <h3 className="mt-1 text-sm font-black uppercase text-slate-900 dark:text-white">{justificacion.empleado}</h3>

              <div className="mt-5 grid gap-3 text-xs">
                <Info label="Archivo original" value={justificacion.documento.originalName} />
                <Info label="Tipo original" value={justificacion.documento.mimeType} />
                <Info label="Peso" value={justificacion.documento.sizeLabel} />
                <Info label="Subido" value={justificacion.documento.uploadedAt} />
              </div>

              <div className="mt-6 grid gap-2">
                <Button className="rounded-md bg-[#004a99] text-xs font-black uppercase text-white hover:bg-[#0061bd]" onClick={() => openJustificacionPdf(justificacion)}>
                  <ExternalLink size={15} />
                  Abrir en ventana
                </Button>
                <Button variant="outline" className="rounded-md text-xs font-black uppercase" onClick={() => downloadJustificacionPdf(justificacion)}>
                  <Download size={15} />
                  Descargar PDF
                </Button>
              </div>
            </aside>

            <div className="min-w-0 bg-slate-100 p-4 dark:bg-[#0b0f19] lg:overflow-y-auto">
              <DocumentPreview justificacion={justificacion} />
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

function DocumentPreview({ justificacion }: { justificacion: Justificacion }) {
  return (
    <article className="mx-auto min-h-[560px] max-w-[760px] rounded-md border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-950">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-5 dark:border-slate-800">
        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.22em] text-[#0061bd]">
            Majo Covisian Group
          </p>
          <h4 className="mt-2 text-2xl font-black uppercase leading-tight text-[#004a99]">
            Documento de Justificación
          </h4>
          <p className="mt-1 text-sm font-medium text-slate-500">
            Vista administrativa normalizada como PDF
          </p>
        </div>
        <div className="rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-right dark:border-slate-800 dark:bg-slate-900">
          <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">Estado</p>
          <p className="mt-1 text-xs font-black uppercase text-slate-900 dark:text-white">
            {justificacion.estado}
          </p>
        </div>
      </div>

      <div className="mt-5 grid gap-3 md:grid-cols-2">
        <PreviewField icon={UserRound} label="Empleado" value={justificacion.empleado} />
        <PreviewField label="Código" value={justificacion.codigo} />
        <PreviewField label="Departamento" value={justificacion.dept} />
        <PreviewField label="Tipo de solicitud" value={justificacion.tipo} />
        <PreviewField
          icon={CalendarDays}
          label="Periodo"
          value={`${justificacion.fechaInicio} / ${justificacion.fechaFin}`}
        />
        <PreviewField
          label="Solicita"
          value={justificacion.solicitanteRol === "supervisor" ? "Supervisor" : "Empleado"}
        />
      </div>

      <section className="mt-5 rounded-md border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900">
        <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Detalle presentado</p>
        <p className="mt-2 text-sm font-medium leading-6 text-slate-700 dark:text-slate-200">
          {justificacion.casoDetalle}
        </p>
      </section>

      <section className="mt-4 rounded-md border border-slate-200 p-4 dark:border-slate-800">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-[#004a99]/10 text-[#004a99] dark:bg-blue-400/10 dark:text-blue-200">
            <FileText size={18} />
          </div>
          <div className="min-w-0">
            <p className="break-words text-sm font-black text-slate-900 dark:text-white">
              {justificacion.documento.previewTitle}
            </p>
            <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
              {justificacion.documento.previewText}
            </p>
          </div>
        </div>
      </section>

      {justificacion.comentarioAdmin && (
        <section className="mt-4 rounded-md border border-[#004a99]/20 bg-[#004a99]/5 p-4">
          <p className="text-[10px] font-black uppercase tracking-widest text-[#004a99]">
            Comentario admin
          </p>
          <p className="mt-2 text-sm font-semibold leading-6 text-slate-700 dark:text-slate-200">
            {justificacion.comentarioAdmin}
          </p>
        </section>
      )}

      <div className="mt-6 flex items-center justify-between border-t border-slate-200 pt-4 text-[10px] font-black uppercase tracking-widest text-slate-400 dark:border-slate-800">
        <span>Archivo PDF</span>
        <span>{justificacion.documento.uploadedAt}</span>
      </div>
    </article>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-900">
      <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">{label}</p>
      <p className="mt-1 break-words text-xs font-bold text-slate-700 dark:text-slate-200">{value}</p>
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
    <div className="rounded-md border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-950">
      <p className="flex items-center gap-1.5 text-[9px] font-black uppercase tracking-widest text-slate-400">
        {Icon && <Icon size={12} />}
        {label}
      </p>
      <p className="mt-1 break-words text-xs font-bold text-slate-800 dark:text-slate-100">
        {value}
      </p>
    </div>
  );
}
