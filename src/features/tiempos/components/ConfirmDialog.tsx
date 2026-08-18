"use client";

interface Props {
  abierto: boolean;
  mensaje: string;
  cargando: boolean;
  onConfirmar: () => void;
  onCancelar: () => void;
}

export function ConfirmDialog({
  abierto,
  mensaje,
  cargando,
  onConfirmar,
  onCancelar,
}: Props) {
  if (!abierto) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="tarjeta-horario w-full max-w-sm rounded-md border border-slate-200 bg-white p-6 shadow-xl">
        <p className="text-[10px] font-black uppercase tracking-[0.22em] text-[#0061bd]">
          Confirmar acción
        </p>
        <p className="mt-3 text-sm font-medium text-slate-600">{mensaje}</p>
        <div className="mt-6 flex justify-end gap-2">
          <button
            onClick={onCancelar}
            disabled={cargando}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-bold text-slate-600 hover:bg-slate-100 transition-colors disabled:opacity-50"
          >
            Cancelar
          </button>
          <button
            onClick={onConfirmar}
            disabled={cargando}
            className="rounded-lg bg-[#004a99] px-4 py-2 text-sm font-bold text-white hover:bg-[#0061bd] transition-colors disabled:opacity-50"
          >
            {cargando ? "Procesando…" : "Sí, continuar"}
          </button>
        </div>
      </div>
    </div>
  );
}
