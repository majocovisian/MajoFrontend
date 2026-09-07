import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Download, FileText, UserRound } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { honorariosService } from "@/features/honorarios/services/honorariosService";

export default async function HonorarioPreviewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const recibo = await honorariosService.getReciboById(Number(id));

  if (!recibo) notFound();

  return (
    <div className="min-h-screen bg-slate-50 p-4 font-inter dark:bg-background md:p-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <header className="flex flex-wrap items-start justify-between gap-4 rounded-3xl border border-slate-200 bg-white px-6 py-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
          <div>
            <Link href="/honorarios" className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-widest text-[#004a99]">
              <ArrowLeft className="h-4 w-4" />
              Volver a honorarios
            </Link>
            <h1 className="mt-3 text-3xl font-black uppercase leading-none text-[#004a99]">Vista previa del recibo</h1>
            <p className="mt-2 text-sm font-medium text-slate-500">
              Revisión administrativa del recibo antes de procesar pago.
            </p>
          </div>
          <Badge className="rounded-full bg-[#004a99]/10 px-3 py-1 font-black text-[#004a99] hover:bg-[#004a99]/10">
            {recibo.periodo}
          </Badge>
        </header>

        <div className="grid gap-6 lg:grid-cols-[340px_1fr]">
          <aside className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-900">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#004a99] text-white">
              <UserRound className="h-6 w-6" />
            </div>
            <h2 className="mt-4 text-xl font-black uppercase text-slate-900 dark:text-slate-100">{recibo.empleado}</h2>
            <p className="mt-1 text-xs font-black uppercase tracking-widest text-slate-400">
              {recibo.rol}
            </p>

            <div className="mt-6 space-y-3">
              <Info label="Área" value={recibo.area ?? "Sin área"} />
              <Info label="Estado" value={recibo.estado} />
              <Info label="Fecha de carga" value={recibo.fecha} />
              <Info label="Subido por" value={recibo.subidoPor ?? "Sin carga"} />
              <Info label="Archivo" value={recibo.fileName ?? "No disponible"} />
              <Info label="Peso" value={recibo.fileSize ?? "No disponible"} />
            </div>

            {recibo.fileUrl && (
              <Button asChild className="mt-6 w-full rounded-full bg-[#004a99] font-black uppercase text-white hover:bg-[#0061bd]">
                <a href={recibo.fileUrl} download={recibo.fileName}>
                  <Download className="mr-2 h-4 w-4" />
                  Descargar recibo
                </a>
              </Button>
            )}
          </aside>

          <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.28em] text-[#0061bd]">Documento</p>
                <h3 className="mt-1 text-lg font-black uppercase text-slate-900">{recibo.fileName ?? "Sin archivo"}</h3>
              </div>
              <FileText className="h-5 w-5 text-[#004a99]" />
            </div>
            <div className="bg-slate-100 p-6">
              <div className="mx-auto flex min-h-[620px] max-w-[680px] flex-col rounded-md bg-white p-10 shadow-sm dark:bg-slate-800">
                <div className="border-b border-slate-200 pb-6">
                  <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">Recibo por honorarios</p>
                  <h4 className="mt-2 text-2xl font-black uppercase text-slate-950">{recibo.periodo}</h4>
                </div>
                <div className="grid flex-1 place-items-center text-center">
                  <div>
                    <FileText className="mx-auto h-20 w-20 text-[#004a99]" />
                    <p className="mt-6 text-xl font-black uppercase text-slate-900">{recibo.empleado}</p>
                    <p className="mt-2 text-sm font-bold text-slate-500">
                      {recibo.fileName ?? "El recibo aún no tiene archivo cargado."}
                    </p>
                    <p className="mt-6 text-xs font-bold uppercase tracking-widest text-slate-400">
                      Vista previa administrativa simulada
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
      <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">{label}</p>
      <p className="mt-1 break-words text-sm font-black text-slate-800">{value}</p>
    </div>
  );
}
