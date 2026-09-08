"use client";

import * as React from "react";
import { Copy, KeyRound, RefreshCcw, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { CodigoRegistroDiario } from "@/types/empleado.types";

interface Props {
  code: CodigoRegistroDiario;
  onGenerate: () => void;
}

export function RegistrationCodePanel({ code, onGenerate }: Props) {
  const [copied, setCopied] = React.useState(false);

  const copyCode = async () => {
    await navigator.clipboard?.writeText(code.codigo);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  };

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.28em] text-[#0061bd]">
            <KeyRound size={14} />
            Código diario
          </p>
          <h2 className="mt-2 text-xl font-black uppercase text-slate-900 dark:text-slate-100">Registro por invitación</h2>
          <p className="mt-1 text-sm font-medium text-slate-500 dark:text-slate-400">
            El admin comparte este código para que el usuario cree su cuenta. Luego queda pendiente de aprobación.
          </p>
        </div>
        <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[10px] font-black uppercase text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300">
          {code.activo ? "Activo" : "Inactivo"}
        </span>
      </div>

      <div className="mt-5 rounded-2xl border border-[#004a99]/15 bg-[#004a99]/5 p-4 dark:border-blue-400/20 dark:bg-blue-400/10">
        <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Código vigente</p>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
          <span className="font-mono text-3xl font-black tracking-widest text-[#004a99] dark:text-blue-300">{code.codigo}</span>
          <div className="flex gap-2">
            <Button type="button" variant="outline" className="rounded-full border-slate-200 font-bold dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700" onClick={copyCode}>
              <Copy className="mr-2 h-4 w-4" />
              {copied ? "Copiado" : "Copiar"}
            </Button>
            <Button type="button" className="rounded-full bg-[#004a99] font-black text-white hover:bg-[#0061bd]" onClick={onGenerate}>
              <RefreshCcw className="mr-2 h-4 w-4" />
              Generar hoy
            </Button>
          </div>
        </div>
      </div>

      <div className="mt-4 grid gap-3 text-sm sm:grid-cols-3">
        <Info label="Fecha" value={code.fecha} />
        <Info label="Usos" value={`${code.usos}/${code.limiteUsos}`} />
        <Info label="Expira" value={code.expiraEn} />
      </div>

      <div className="mt-4 flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 p-3 text-xs font-bold text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
        <ShieldCheck className="h-4 w-4 shrink-0 text-[#004a99] dark:text-blue-300" />
        La cuenta creada con código no ingresa al sistema hasta que administración la apruebe.
      </div>
    </section>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-800">
      <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">{label}</p>
      <p className="mt-1 text-sm font-black text-slate-800 dark:text-slate-100">{value}</p>
    </div>
  );
}
