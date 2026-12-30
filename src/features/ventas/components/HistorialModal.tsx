"use client";

import { useEffect, useRef, useState } from "react";
import { AlertCircle, Bot, Loader2, MessagesSquare, SendHorizontal } from "lucide-react";
import { Dialog, DialogClose, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { useLayoutSession } from "@/features/layout/hooks/useLayoutSession";
import { getInitials } from "@/lib/media";
import { cn } from "@/lib/utils";
import type { VentaComentario } from "@/types/venta.types";
import { mensajeError } from "@/features/bases/services/basesService";

type HistorialModalProps = {
  titulo?: string;
  descripcion: string;
  /** Debe ser estable (useCallback): se vuelve a leer cuando cambia. */
  listar: () => Promise<VentaComentario[]>;
  comentar?: (texto: string) => Promise<void>;
  onClose: () => void;
};

const MAXIMO_CARACTERES = 2000;

export function HistorialModal({ titulo = "Historial de comentarios", descripcion, listar, comentar, onClose }: HistorialModalProps) {
  const { user } = useLayoutSession();
  const [borrador, setBorrador] = useState("");
  const [comentarios, setComentarios] = useState<VentaComentario[]>([]);
  const [cargando, setCargando] = useState(true);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const final = useRef<HTMLLIElement>(null);

  useEffect(() => {
    final.current?.scrollIntoView({ block: "end" });
  }, [comentarios]);

  useEffect(() => {
    let vigente = true;
    listar()
      .then((lista) => vigente && setComentarios(lista))
      .catch((e) => vigente && setError(mensajeError(e, "No se pudo cargar el historial.")))
      .finally(() => vigente && setCargando(false));
    return () => {
      vigente = false;
    };
  }, [listar]);

  const agregar = async () => {
    const texto = borrador.trim();
    if (!comentar || !texto || enviando) return;
    setEnviando(true);
    setError(null);
    try {
      await comentar(texto);
      setBorrador("");
      setComentarios(await listar());
    } catch (e) {
      setError(mensajeError(e, "No se pudo guardar el comentario."));
    } finally {
      setEnviando(false);
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="flex max-h-[90vh] flex-col gap-0 overflow-hidden rounded-3xl p-0 sm:max-w-2xl dark:bg-slate-900">
        <header className="flex items-center gap-4 border-b border-slate-200 px-6 py-5 pr-12 dark:border-slate-800">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-[#004a99] text-white shadow-sm">
            <MessagesSquare size={20} />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <DialogTitle className="text-lg font-black uppercase tracking-tight text-slate-900 dark:text-white">
                {titulo}
              </DialogTitle>
              <span className="rounded-full border border-[#004a99]/20 bg-[#004a99]/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#004a99] dark:border-blue-300/20 dark:bg-blue-300/10 dark:text-blue-200">
                {comentarios.length} registrados
              </span>
            </div>
            <p className="mt-1 truncate text-xs font-semibold text-slate-500 dark:text-slate-400">
              {descripcion}
            </p>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto bg-slate-50 px-6 py-5 dark:bg-slate-950/40">
          {cargando ? (
            <div className="flex items-center justify-center gap-2 py-10 text-sm font-semibold text-slate-400">
              <Loader2 size={16} className="animate-spin" />
              Cargando historial…
            </div>
          ) : comentarios.length > 0 ? (
            <ol className="relative space-y-4 before:absolute before:bottom-4 before:left-4 before:top-4 before:w-px before:bg-slate-200 dark:before:bg-slate-700">
              {comentarios.toReversed().map((comentario) => (
                <ComentarioItem key={comentario.id} comentario={comentario} esReciente={comentario.id === comentarios[0].id} />
              ))}
              <li ref={final} aria-hidden />
            </ol>
          ) : (
            <div className="py-10 text-center">
              <p className="text-sm font-bold text-slate-600 dark:text-slate-300">Sin registros todavía</p>
              {comentar && <p className="mt-1 text-xs font-medium text-slate-400">Agrega la primera observación sobre este cliente.</p>}
            </div>
          )}
        </div>

        <footer className="border-t border-slate-200 px-6 py-4 dark:border-slate-800">
          {comentar && (
            <>
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <label htmlFor="nuevo-comentario" className="text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-300">
                  Agregar nuevo comentario
                </label>
                <span className="text-[10px] font-bold uppercase tracking-wide text-slate-400">
                  Visible para supervisores y agentes
                </span>
              </div>
              <div className="flex gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#004a99] text-[11px] font-bold text-white">
                  {user.initials}
                </span>
                <textarea
                  id="nuevo-comentario"
                  value={borrador}
                  onChange={(e) => setBorrador(e.target.value)}
                  rows={3}
                  maxLength={MAXIMO_CARACTERES}
                  disabled={enviando}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) void agregar();
                  }}
                  placeholder="Escribe una observación detallada del cliente..."
                  className="min-h-20 w-full resize-none rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-900 shadow-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0061bd] dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
              </div>
            </>
          )}
          {error && (
            <p role="alert" className="mt-3 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
              <AlertCircle size={14} className="mt-0.5 shrink-0" />
              {error}
            </p>
          )}
          <div className="mt-3 flex items-center justify-end gap-2">
            {comentar && (
              <span className="mr-auto text-[10px] font-semibold tabular-nums text-slate-400">
                {borrador.length}/{MAXIMO_CARACTERES} · Ctrl+Enter para enviar
              </span>
            )}
            <DialogClose asChild>
              <button
                type="button"
                className="flex h-10 items-center rounded-full border border-slate-200 bg-white px-4 text-[11px] font-black uppercase text-slate-600 shadow-sm transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                Cerrar
              </button>
            </DialogClose>
            {comentar && (
              <button
                type="button"
                onClick={() => void agregar()}
                disabled={!borrador.trim() || enviando}
                className="flex h-10 items-center gap-2 rounded-full bg-[#004a99] px-4 text-[11px] font-black uppercase text-white shadow-sm transition-colors hover:bg-[#0061bd] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-[#004a99]"
              >
                {enviando ? <Loader2 size={14} className="animate-spin" /> : <SendHorizontal size={14} />}
                {enviando ? "Guardando…" : "Agregar comentario"}
              </button>
            )}
          </div>
        </footer>
      </DialogContent>
    </Dialog>
  );
}

function ComentarioItem({ comentario, esReciente }: { comentario: VentaComentario; esReciente: boolean }) {
  return (
    <li className="relative flex gap-3">
      <span
        className={cn(
          "relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ring-4 ring-slate-50 dark:ring-slate-950",
          comentario.esSistema
            ? "bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-200"
            : "bg-[#004a99] text-white",
        )}
      >
        {comentario.esSistema ? <Bot size={14} /> : getInitials(comentario.autor)}
      </span>
      <article className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-black text-slate-900 dark:text-white">{comentario.autor}</span>
            <span
              className={cn(
                "rounded-full border px-2 py-0.5 text-[10px] font-bold",
                comentario.esSistema
                  ? "border-slate-200 bg-slate-100 text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400"
                  : "border-[#004a99]/20 bg-[#004a99]/10 text-[#004a99] dark:border-blue-300/20 dark:bg-blue-300/10 dark:text-blue-200",
              )}
            >
              {comentario.rol ?? "Usuario"}
            </span>
          </div>
          <div className="flex items-center gap-2">
            {esReciente && (
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                Más reciente
              </span>
            )}
            {comentario.ip && <span className="font-mono text-[11px] font-semibold text-slate-400">IP {comentario.ip}</span>}
            <time className="text-[11px] font-bold text-slate-400">{comentario.fecha}</time>
          </div>
        </div>
        <p className="mt-3 whitespace-pre-wrap break-words rounded-lg bg-slate-50 px-3 py-2.5 text-sm font-medium leading-relaxed text-slate-700 dark:bg-slate-800/60 dark:text-slate-200">
          {comentario.texto}
        </p>
      </article>
    </li>
  );
}
