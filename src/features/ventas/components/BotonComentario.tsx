import { MessageSquareText } from "lucide-react";
import { cn } from "@/lib/utils";

type BotonComentarioProps = {
  ultimo?: string | null;
  total: number;
  onClick: () => void;
};

export function BotonComentario({ ultimo, total, onClick }: BotonComentarioProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={ultimo || "Ver historial de comentarios"}
      className="group/comentario flex max-w-56 items-center gap-2 rounded-lg px-1.5 py-1 text-left transition-colors hover:bg-white/70 xl:max-w-72 2xl:max-w-md dark:hover:bg-slate-800/60"
    >
      <MessageSquareText size={14} className="shrink-0 text-[#0061bd] dark:text-blue-300" />
      <span
        className={cn(
          "truncate font-semibold uppercase group-hover/comentario:text-[#004a99] dark:group-hover/comentario:text-white",
          ultimo ? "text-slate-700 dark:text-slate-200" : "italic normal-case text-slate-400",
        )}
      >
        {ultimo || "Sin comentarios"}
      </span>
      {total > 0 && (
        <span className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white px-1.5 text-[10px] font-black tabular-nums text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
          {total}
        </span>
      )}
    </button>
  );
}
