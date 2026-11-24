"use client";

import { useState, type FormEvent } from "react";
import { SquarePen } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { aFecha, formatearFecha } from "../lib/leerExcelBase";
import { normalizarNumero, PATRON_NUMERO } from "../lib/repetidos";
import type { RegistroBase } from "../types/bases.types";

type BasesEditarModalProps = {
  registro: RegistroBase;
  otrosNumeros: Set<string>;
  onGuardar: (cambios: Partial<Omit<RegistroBase, "fila">>) => void;
  onClose: () => void;
};

type Formulario = {
  dni: string;
  nombre: string;
  numero: string;
  fibra: string;
  fecha: string;
  operador: string;
  observaciones: string;
};

const CAMPOS: { key: Exclude<keyof Formulario, "observaciones">; label: string; maxLength: number; placeholder?: string }[] = [
  { key: "dni", label: "DNI", maxLength: 20 },
  { key: "nombre", label: "Nombre", maxLength: 200 },
  { key: "numero", label: "Número", maxLength: 30 },
  { key: "fibra", label: "Fibra", maxLength: 50, placeholder: "NEBA, NEBAL, FTTH" },
  { key: "fecha", label: "F. Planificación", maxLength: 200, placeholder: "dd/mm/aaaa hh:mm" },
  { key: "operador", label: "Operador", maxLength: 100 },
];

const INPUT_CLASS =
  "h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-900 placeholder:font-medium placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0061bd] dark:border-slate-700 dark:bg-slate-900 dark:text-white";

export function BasesEditarModal({ registro, otrosNumeros, onGuardar, onClose }: BasesEditarModalProps) {
  const [form, setForm] = useState<Formulario>({
    dni: registro.dni,
    nombre: registro.nombre,
    numero: registro.numero,
    fibra: registro.fibra,
    fecha: formatearFecha(registro.fecha, registro.fechaTexto),
    operador: registro.operador,
    observaciones: registro.observaciones,
  });

  const [errorNumero, setErrorNumero] = useState<string | null>(null);

  const cambiar = (key: keyof Formulario, valor: string) => {
    setForm((previo) => ({ ...previo, [key]: valor }));
    if (key === "numero") setErrorNumero(null);
  };

  const guardar = (e: FormEvent) => {
    e.preventDefault();
    const limpio = (valor: string) => valor.replace(/\s+/g, " ").trim();
    const numero = normalizarNumero(form.numero);
    if (!PATRON_NUMERO.test(numero)) {
      setErrorNumero("El número debe tener entre 6 y 15 dígitos.");
      return;
    }
    if (otrosNumeros.has(numero)) {
      setErrorNumero("Ese número ya está en otra fila de la tabla.");
      return;
    }
    onGuardar({
      dni: limpio(form.dni).toUpperCase(),
      nombre: limpio(form.nombre),
      numero,
      fibra: limpio(form.fibra).toUpperCase(),
      ...aFecha(limpio(form.fecha)),
      operador: limpio(form.operador),
      observaciones: form.observaciones.trim(),
    });
    onClose();
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="gap-0 overflow-hidden rounded-2xl p-0 sm:max-w-xl dark:bg-slate-900">
        <header className="flex items-center gap-3 border-b border-slate-200 px-5 py-4 pr-12 dark:border-slate-800">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#004a99] text-white shadow-sm">
            <SquarePen size={18} />
          </div>
          <div className="min-w-0">
            <DialogTitle className="text-sm font-black uppercase text-slate-900 dark:text-white">Editar registro</DialogTitle>
            <DialogDescription className="truncate text-[11px] font-medium uppercase text-slate-500 dark:text-slate-400">
              {registro.nombre || registro.dni || `Fila ${registro.fila}`}
            </DialogDescription>
          </div>
        </header>

        <form onSubmit={guardar}>
          <div className="grid gap-4 px-5 py-5 sm:grid-cols-2">
            {CAMPOS.map((campo) => (
              <label key={campo.key} className={campo.key === "nombre" ? "sm:col-span-2" : undefined}>
                <span className="mb-1.5 block text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {campo.label}
                </span>
                <input
                  value={form[campo.key]}
                  onChange={(e) => cambiar(campo.key, e.target.value)}
                  maxLength={campo.maxLength}
                  placeholder={campo.placeholder}
                  aria-invalid={campo.key === "numero" && Boolean(errorNumero)}
                  className={`${INPUT_CLASS} ${campo.key === "numero" && errorNumero ? "border-rose-400 ring-1 ring-rose-300" : ""}`}
                />
                {campo.key === "numero" && errorNumero && (
                  <span role="alert" className="mt-1 block text-[11px] font-semibold text-rose-600 dark:text-rose-300">
                    {errorNumero}
                  </span>
                )}
              </label>
            ))}
            <label className="sm:col-span-2">
              <span className="mb-1.5 block text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Observaciones
              </span>
              <textarea
                value={form.observaciones}
                onChange={(e) => cambiar("observaciones", e.target.value)}
                rows={3}
                maxLength={1000}
                className={`${INPUT_CLASS} h-auto resize-none py-2.5`}
              />
            </label>
          </div>

          <footer className="flex justify-end gap-2 border-t border-slate-200 bg-slate-50 px-5 py-3 dark:border-slate-800 dark:bg-slate-950/40">
            <button
              type="button"
              onClick={onClose}
              className="h-9 rounded-xl border border-slate-200 bg-white px-4 text-xs font-bold text-slate-600 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="h-9 rounded-xl bg-[#004a99] px-4 text-xs font-black uppercase text-white shadow-sm transition-colors hover:bg-[#0061bd]"
            >
              Guardar cambios
            </button>
          </footer>
        </form>
      </DialogContent>
    </Dialog>
  );
}
