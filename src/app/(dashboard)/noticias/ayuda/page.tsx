import Link from "next/link";
import { ArrowLeft, ClipboardCheck, HelpCircle, Mail, MessageSquare, Settings } from "lucide-react";

const helpOptions = [
  {
    title: "Problemas de acceso",
    icon: Settings,
    description: "Restablecimiento de contraseña, permisos de rol, registro pendiente o validación de cuenta.",
    action: "Crear ticket de acceso",
  },
  {
    title: "Documentos y archivos",
    icon: ClipboardCheck,
    description: "Soporte para subir recibos, facturas, documentos de equipo o vistas previas que no cargan.",
    action: "Reportar documento",
  },
  {
    title: "Comunicación interna",
    icon: MessageSquare,
    description: "Dudas sobre chat, noticias, humor moderado, políticas internas o permisos de contacto.",
    action: "Solicitar ayuda",
  },
];

export default function CentralAyudaPage() {
  return (
    <main className="mx-auto w-full max-w-[1500px] space-y-6 px-4 py-6 font-inter">
      <div className="rounded-[28px] border border-slate-200 bg-white p-7 shadow-sm">
        <Link href="/noticias" className="mb-5 inline-flex items-center gap-2 text-[11px] font-black uppercase text-[#004a99]">
          <ArrowLeft size={16} /> Volver a noticias
        </Link>
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-[11px] font-black uppercase tracking-[0.28em] text-[#0089bd]">Soporte operativo</p>
            <h1 className="mt-2 text-4xl font-black uppercase tracking-tight text-[#004a99]">Central de ayuda</h1>
            <p className="mt-2 max-w-3xl text-sm font-medium text-slate-600">
              Punto único para registrar incidencias internas y resolver bloqueos del sistema.
            </p>
          </div>
          <div className="rounded-2xl bg-slate-900 px-5 py-4 text-white">
            <HelpCircle className="mb-2" size={22} />
            <p className="text-[11px] font-black uppercase">Atención administrativa</p>
          </div>
        </div>
      </div>

      <section className="grid gap-5 lg:grid-cols-3">
        {helpOptions.map((option) => {
          const Icon = option.icon;
          return (
            <article key={option.title} className="flex min-h-[260px] flex-col rounded-[26px] border border-slate-200 bg-white p-6 shadow-sm">
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-[#004a99]">
                <Icon size={22} />
              </div>
              <h2 className="text-sm font-black uppercase text-slate-900">{option.title}</h2>
              <p className="mt-3 flex-1 text-sm font-medium leading-relaxed text-slate-600">{option.description}</p>
              <a href={`mailto:soporte@covisian.local?subject=${encodeURIComponent(option.title)}`} className="mt-5 flex h-11 items-center justify-center gap-2 rounded-2xl bg-[#004a99] text-[11px] font-black uppercase text-white shadow-sm transition-colors hover:bg-[#0061bd]">
                <Mail size={16} /> {option.action}
              </a>
            </article>
          );
        })}
      </section>

      <section className="rounded-[26px] border border-slate-200 bg-white p-6 shadow-sm">
        <p className="text-[11px] font-black uppercase tracking-[0.22em] text-slate-400">SLA recomendado</p>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl bg-slate-50 p-4">
            <p className="text-2xl font-black text-[#004a99]">2 h</p>
            <p className="text-[11px] font-black uppercase text-slate-500">Acceso bloqueado</p>
          </div>
          <div className="rounded-2xl bg-slate-50 p-4">
            <p className="text-2xl font-black text-[#004a99]">24 h</p>
            <p className="text-[11px] font-black uppercase text-slate-500">Documentos y pagos</p>
          </div>
          <div className="rounded-2xl bg-slate-50 p-4">
            <p className="text-2xl font-black text-[#004a99]">48 h</p>
            <p className="text-[11px] font-black uppercase text-slate-500">Mejoras y solicitudes</p>
          </div>
        </div>
      </section>
    </main>
  );
}
