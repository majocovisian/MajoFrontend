import { format } from "date-fns";
import { es } from "date-fns/locale";
import { fechaPeruKey } from "../utils/fecha";

export function DateSeparator({ date }: { date: string }) {
  const claveMensaje = fechaPeruKey(date);
  const hoy = fechaPeruKey(Date.now());
  const ayer = fechaPeruKey(Date.now() - 24 * 60 * 60 * 1000);

  let label: string;
  if (claveMensaje === hoy) label = "Hoy";
  else if (claveMensaje === ayer) label = "Ayer";
  else {
    // Reconstruimos la fecha "de calendario" (año/mes/día) a partir de la
    // clave en hora de Perú, en vez de formatear el instante original, para
    // que el resultado no dependa del huso horario del navegador.
    const [anio, mes, dia] = claveMensaje.split("-").map(Number);
    label = format(new Date(anio, mes - 1, dia), "dd 'de' MMMM 'de' yyyy", {
      locale: es,
    });
  }

  return (
    <div className="flex items-center justify-center my-3">
      <span className="bg-white/90 dark:bg-[#182229]/90 text-slate-500 dark:text-[#8696a0] text-[12.5px] px-3 py-1 rounded-lg shadow-sm">
        {label}
      </span>
    </div>
  );
}
