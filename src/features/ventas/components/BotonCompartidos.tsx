import Link from "next/link";
import { UsersRound } from "lucide-react";
import { ORIGENES_COMPARTIDOS, type OrigenCompartidos } from "../lib/origenCompartidos";

export const CLASE_BOTON_TARJETA =
  "flex h-11 items-center gap-2 rounded-xl border-2 border-dashed border-slate-300 bg-white px-5 text-xs font-black uppercase text-slate-700 shadow-sm transition-colors hover:border-[#004a99] hover:text-[#004a99] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-blue-300 dark:hover:text-blue-200";

export function BotonCompartidos({ origen, total }: { origen: OrigenCompartidos; total: number }) {
  if (total === 0) return null;

  return (
    <Link
      href={ORIGENES_COMPARTIDOS[origen].compartidos}
      className={CLASE_BOTON_TARJETA}
    >
      <UsersRound size={15} />
      Compartidos
      <span className="rounded-full bg-[#004a99] px-2 py-0.5 text-[10px] tabular-nums text-white">{total}</span>
    </Link>
  );
}
