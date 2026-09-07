import { format, isToday, isYesterday } from "date-fns";
import { es } from "date-fns/locale";

export function DateSeparator({ date }: { date: string }) {
  const fecha = new Date(date);
  let label: string;
  if (isToday(fecha)) label = "Hoy";
  else if (isYesterday(fecha)) label = "Ayer";
  else label = format(fecha, "dd 'de' MMMM 'de' yyyy", { locale: es });
  return (
    <div className="flex items-center justify-center my-3">
      <span className="bg-white/90 dark:bg-[#182229]/90 text-slate-500 dark:text-[#8696a0] text-[12.5px] px-3 py-1 rounded-lg shadow-sm">
        {label}
      </span>
    </div>
  );
}
