import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Download, FileText, UserRound } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { API_BASE_URL, BACKEND_URL } from "@/lib/config"; // ✅ NUEVO: Importamos las URLs centralizadas

export default async function FacturaPreviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  // ✅ Usamos API_BASE_URL para la petición fetch (incluye /api)
  const res = await fetch(`${API_BASE_URL}/facturas/por-empleado/${id}`, {
    cache: "no-store",
  });
  const factura = res.ok ? await res.json() : null;

  if (!factura || !factura.fileUrl) notFound();

  // ✅ Usamos BACKEND_URL para la URL del archivo (sin /api)
  const url = `${BACKEND_URL}${factura.fileUrl}`;

  return (
    <div className="min-h-screen bg-slate-50 p-4 font-inter dark:bg-background md:p-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <header className="flex flex-wrap items-start justify-between gap-4 rounded-3xl border border-slate-200 bg-white px-6 py-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
          <div>
            <Link
              href="/facturas"
              className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-widest text-[#004a99]"
            >
              <ArrowLeft className="h-4 w-4" />
              Volver a facturas
            </Link>
            <h1 className="mt-3 text-3xl font-black uppercase leading-none text-[#004a99]">
              Vista previa de factura
            </h1>
            <p className="mt-2 text-sm font-medium text-slate-500">
              Documento de pago cargado por administración.
            </p>
          </div>
          <Badge className="rounded-full bg-[#004a99]/10 px-3 py-1 font-black text-[#004a99] hover:bg-[#004a99]/10">
            {factura.periodo}
          </Badge>
        </header>

        <div className="grid gap-6 lg:grid-cols-[340px_1fr]">
          <aside className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-900">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#004a99] text-white">
              <UserRound className="h-6 w-6" />
            </div>
            <h2 className="mt-4 text-xl font-black uppercase text-slate-900 dark:text-slate-100">
              {factura.empleado}
            </h2>
            <p className="mt-1 text-xs font-black uppercase tracking-widest text-slate-400">
              {factura.rol}
            </p>
            <div className="mt-6 space-y-3">
              <Info label="Área" value={factura.area} />
              <Info label="RUC" value={factura.ruc} />
              <Info label="Estado" value={factura.estado} />
              <Info label="Fecha de carga" value={factura.fecha} />
              <Info label="Archivo" value={factura.fileName ?? "No disponible"} />
              <Info label="Peso" value={factura.fileSize ?? "No disponible"} />
            </div>
            <Button
              asChild
              className="mt-6 w-full rounded-full bg-[#004a99] font-black uppercase text-white hover:bg-[#0061bd]"
            >
              <a href={url} download={factura.fileName}>
                <Download className="mr-2 h-4 w-4" />
                Descargar factura
              </a>
            </Button>
          </aside>

          <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.28em] text-[#0061bd]">
                  Documento
                </p>
                <h3 className="mt-1 text-lg font-black uppercase text-slate-900">
                  {factura.fileName ?? "Sin archivo"}
                </h3>
              </div>
              <FileText className="h-5 w-5 text-[#004a99]" />
            </div>
            {/* 📄 PDF REAL embebido */}
            <iframe
              src={url}
              title={`Factura ${factura.periodo}`}
              className="h-[72vh] w-full bg-slate-100"
            />
          </section>
        </div>
      </div>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
      <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
        {label}
      </p>
      <p className="mt-1 break-words text-sm font-black text-slate-800">
        {value}
      </p>
    </div>
  );
}