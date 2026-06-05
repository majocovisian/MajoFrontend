import Link from "next/link";
import { ArrowLeft, BadgeCheck, FileText, ShieldCheck, Users } from "lucide-react";

const policyBlocks = [
  {
    title: "Conducta y convivencia",
    icon: Users,
    items: [
      "Mantener trato respetuoso en canales internos, chat y publicaciones.",
      "Evitar lenguaje ofensivo, discriminatorio o contenido que afecte el clima laboral.",
      "Reportar incidencias al supervisor directo o administración.",
    ],
  },
  {
    title: "Seguridad de información",
    icon: ShieldCheck,
    items: [
      "No compartir credenciales, capturas sensibles ni datos de clientes fuera del sistema.",
      "Usar documentos internos solo para fines operativos autorizados.",
      "Solicitar permisos antes de reenviar archivos de equipos o pagos.",
    ],
  },
  {
    title: "Publicaciones internas",
    icon: FileText,
    items: [
      "Noticias, sorteos y comunicados deben tener título, descripción, imagen y requisitos claros.",
      "Los chistes enviados por colaboradores pasan por revisión administrativa antes de publicarse.",
      "La administración puede editar, rechazar o retirar contenido que no cumpla los criterios.",
    ],
  },
];

export default function PoliticasInternasPage() {
  return (
    <main className="mx-auto w-full max-w-[1500px] space-y-6 px-4 py-6 font-inter">
      <div className="rounded-[28px] border border-slate-200 bg-white p-7 shadow-sm">
        <Link href="/noticias" className="mb-5 inline-flex items-center gap-2 text-[11px] font-black uppercase text-[#004a99]">
          <ArrowLeft size={16} /> Volver a noticias
        </Link>
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-[11px] font-black uppercase tracking-[0.28em] text-[#0089bd]">Gobierno interno</p>
            <h1 className="mt-2 text-4xl font-black uppercase tracking-tight text-[#004a99]">Políticas internas</h1>
            <p className="mt-2 max-w-3xl text-sm font-medium text-slate-600">
              Lineamientos rápidos para mantener una comunicación clara, segura y útil dentro de Covisian.
            </p>
          </div>
          <div className="rounded-2xl bg-blue-50 px-5 py-4 text-[#004a99]">
            <BadgeCheck className="mb-2" size={22} />
            <p className="text-[11px] font-black uppercase">Versión vigente 2026</p>
          </div>
        </div>
      </div>

      <section className="grid gap-5 lg:grid-cols-3">
        {policyBlocks.map((block) => {
          const Icon = block.icon;
          return (
            <article key={block.title} className="rounded-[26px] border border-slate-200 bg-white p-6 shadow-sm">
              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#004a99] text-white">
                  <Icon size={20} />
                </div>
                <h2 className="text-sm font-black uppercase text-slate-900">{block.title}</h2>
              </div>
              <div className="space-y-3">
                {block.items.map((item) => (
                  <div key={item} className="rounded-2xl bg-slate-50 p-4 text-sm font-semibold leading-relaxed text-slate-600">
                    {item}
                  </div>
                ))}
              </div>
            </article>
          );
        })}
      </section>
    </main>
  );
}
