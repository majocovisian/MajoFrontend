"use client";

import { useState } from "react";
import { CalendarDays } from "lucide-react";
import { es } from "react-day-picker/locale";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

type CampoFechaProps = {
  value: string;
  onChange: (fechaISO: string) => void;
  id?: string;
  invalido?: boolean;
  desde?: Date;
  hasta?: Date;
};

const CLASE_INPUT =
  "h-10 w-full rounded-xl border bg-white pl-3 pr-10 text-xs font-bold tabular-nums text-slate-900 shadow-sm placeholder:font-medium placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0061bd] dark:bg-slate-900 dark:text-white";

function isoATexto(iso: string) {
  const [anio, mes, dia] = iso.split("-");
  return anio && mes && dia ? `${dia}/${mes}/${anio}` : "";
}

function textoAIso(texto: string) {
  const coincidencia = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(texto);
  if (!coincidencia) return "";
  const [, dia, mes, anio] = coincidencia;
  const fecha = new Date(Date.UTC(Number(anio), Number(mes) - 1, Number(dia)));
  const valida =
    fecha.getUTCFullYear() === Number(anio) && fecha.getUTCMonth() === Number(mes) - 1 && fecha.getUTCDate() === Number(dia);
  return valida ? `${anio}-${mes}-${dia}` : "";
}

function aplicarMascara(crudo: string) {
  const digitos = crudo.replace(/\D/g, "").slice(0, 8);
  if (digitos.length <= 2) return digitos;
  if (digitos.length <= 4) return `${digitos.slice(0, 2)}/${digitos.slice(2)}`;
  return `${digitos.slice(0, 2)}/${digitos.slice(2, 4)}/${digitos.slice(4)}`;
}

function isoADate(iso: string) {
  const [anio, mes, dia] = iso.split("-").map(Number);
  return new Date(anio, mes - 1, dia);
}

function dateAIso(fecha: Date) {
  const mes = String(fecha.getMonth() + 1).padStart(2, "0");
  const dia = String(fecha.getDate()).padStart(2, "0");
  return `${fecha.getFullYear()}-${mes}-${dia}`;
}

export function CampoFecha({ value, onChange, id, invalido = false, desde, hasta }: CampoFechaProps) {
  const [abierto, setAbierto] = useState(false);
  const [borrador, setBorrador] = useState<string | null>(null);
  const texto = borrador ?? isoATexto(value);

  const escribir = (crudo: string) => {
    const enmascarado = aplicarMascara(crudo);
    setBorrador(enmascarado);
    const iso = textoAIso(enmascarado);
    if (iso) {
      onChange(iso);
      setBorrador(null);
    } else if (value) {
      onChange("");
    }
  };

  return (
    <Popover open={abierto} onOpenChange={setAbierto} modal>
      <div className="relative">
        <input
          id={id}
          value={texto}
          onChange={(e) => escribir(e.target.value)}
          onBlur={() => setBorrador(null)}
          inputMode="numeric"
          placeholder="__/__/____"
          autoComplete="off"
          aria-invalid={invalido || undefined}
          className={cn(CLASE_INPUT, invalido ? "border-rose-400" : "border-slate-200 dark:border-slate-700")}
        />
        <PopoverTrigger asChild>
          <button
            type="button"
            aria-label="Abrir calendario"
            className="absolute right-1.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-[#004a99] transition-colors hover:bg-[#004a99]/10 dark:text-[#5c9dff] dark:hover:bg-slate-800"
          >
            <CalendarDays size={15} />
          </button>
        </PopoverTrigger>
      </div>
      <PopoverContent align="end" className="w-auto rounded-xl border-slate-200 p-0 shadow-xl dark:border-slate-700">
        <Calendar
          mode="single"
          locale={es}
          captionLayout="dropdown"
          selected={value ? isoADate(value) : undefined}
          defaultMonth={value ? isoADate(value) : (hasta ?? new Date())}
          startMonth={desde ?? new Date(1900, 0)}
          endMonth={hasta ?? new Date(new Date().getFullYear() + 2, 11)}
          disabled={[...(desde ? [{ before: desde }] : []), ...(hasta ? [{ after: hasta }] : [])]}
          onSelect={(fecha) => {
            if (!fecha) return;
            setBorrador(null);
            onChange(dateAIso(fecha));
            setAbierto(false);
          }}
        />
      </PopoverContent>
    </Popover>
  );
}
