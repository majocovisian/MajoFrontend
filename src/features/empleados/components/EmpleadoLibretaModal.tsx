import * as React from "react";
import { Dialog, DialogContent, DialogTitle, DialogClose } from "@/components/ui/dialog";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { X, ChevronLeft, ChevronRight, UserCheck, Clock, UserX, Loader2 } from "lucide-react";
import type { Empleado } from "@/types/empleado.types";
import { getAvatarUrl, getInitials } from "@/lib/media";
import type {
  DiaCalendarioMensual,
  MetricasCalendarioMensual,
} from "@/features/asistencia/services/asistenciaService";

interface EmpleadoLibretaModalProps {
  employee: Empleado | null;
  isOpen: boolean;
  onClose: (val: boolean) => void;
  dias: DiaCalendarioMensual[];
  metricas: MetricasCalendarioMensual | null;
  loading: boolean;
  anio: number;
  mes: number;
  onPrevMonth: () => void;
  onNextMonth: () => void;
}

const MESES = [
  "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
  "Julio", "Agosto", "Setiembre", "Octubre", "Noviembre", "Diciembre",
];

// ✅ Estilos por color lógico del backend (verde/amarillo/rojo/morado/azul_claro/celeste/naranja/gris)
const COLOR_STYLES: Record<string, string> = {
  verde: "bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/20",
  amarillo: "bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/20",
  rojo: "bg-rose-100 text-rose-700 border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/20",
  morado: "bg-violet-100 text-violet-700 border-violet-200 dark:bg-violet-500/15 dark:text-violet-300 dark:border-violet-500/20",
  azul_claro: "bg-sky-100 text-sky-700 border-sky-200 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-500/20",
  celeste: "bg-cyan-100 text-cyan-700 border-cyan-200 dark:bg-cyan-500/15 dark:text-cyan-300 dark:border-cyan-500/20",
  naranja: "bg-orange-100 text-orange-700 border-orange-200 dark:bg-orange-500/15 dark:text-orange-300 dark:border-orange-500/20",
  gris: "bg-slate-100 text-slate-500 border-slate-200 dark:bg-white/5 dark:text-slate-300 dark:border-white/10",
};

const ESTADO_LABEL: Record<string, string> = {
  puntual: "Presente",
  semana_completa: "Presente",
  tardanza: "Tarde",
  falta: "Ausente",
  justificado: "Justificado",
  justificado_pendiente: "Pendiente",
  feriado: "Feriado",
  jornada_parcial: "Media jornada",
  no_laborable: "Libre",
  none: "Futuro",
};

// diaSemana del backend: 1=lunes..7=domingo. El calendario va DOMINGO → SÁBADO.
const DIAS_SEMANA_CORTO = ["LUN", "MAR", "MIÉ", "JUE", "VIE", "SÁB", "DOM"];
const CABECERA_DOM_SAB = ["DOM", "LUN", "MAR", "MIÉ", "JUE", "VIE", "SÁB"];

// Las horas guardadas en BD ya son hora de Perú (hora de pared) escrita con sufijo "Z".
// Se leen tal cual del string ISO, sin convertir con la zona del navegador (si no, se
// restarían 5 h). Igual que el calendario de Estadísticas.
const fmtHora = (iso: string | null | undefined) => {
  if (!iso) return "--:--";
  const match = iso.match(/T(\d{2}):(\d{2})/);
  if (!match) return "--:--";
  let h = parseInt(match[1], 10);
  const ampm = h >= 12 ? "PM" : "AM";
  h = h % 12 || 12;
  return `${String(h).padStart(2, "0")}:${match[2]} ${ampm}`;
};

// `fecha` es medianoche UTC que ya representa el día calendario de Perú.
const fmtFecha = (iso: string) =>
  new Date(iso).toLocaleDateString("es-PE", {
    timeZone: "UTC",
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

const PERU_TZ = "America/Lima";

// `fecha` llega como medianoche UTC que ya representa el día calendario de Perú
// (ver `soloFecha`/`ahoraPeru` en el backend), por eso se compara por componentes UTC
// contra el día de HOY calculado también en hora de Perú (nunca la hora local del navegador).
const peruDateKey = (d: Date) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: PERU_TZ }).format(d);

const fechaKeyUTC = (iso: string) => {
  const d = new Date(iso);
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-${String(d.getUTCDate()).padStart(2, "0")}`;
};

const esHoy = (iso: string) => fechaKeyUTC(iso) === peruDateKey(new Date());

function calcularHoras(entrada: string | null, salida: string | null, esActivo: boolean): string {
  if (!entrada) return "--";
  if (!salida) return esActivo ? "Activo" : "--";
  const mins = Math.max(0, (new Date(salida).getTime() - new Date(entrada).getTime()) / 60000);
  const h = Math.floor(mins / 60);
  const m = Math.round(mins % 60);
  return `${h}h ${m}m`;
}

function generarNotaAnalisis(nombre: string, metricas: MetricasCalendarioMensual): string {
  const primerNombre = nombre.split(" ")[0] || "El colaborador";
  if (metricas.asistenciaPct >= 95) {
    return `${primerNombre} mantiene una puntualidad excepcional este mes, con ${metricas.asistenciaPct}% de asistencia. Excelente desempeño.`;
  }
  if (metricas.asistenciaPct >= 80) {
    return `${primerNombre} tiene un desempeño estable este mes (${metricas.asistenciaPct}% de asistencia), aunque registra ${metricas.tardanzasPct}% de tardanzas que conviene seguir de cerca.`;
  }
  if (metricas.asistenciaPct > 0) {
    return `${primerNombre} presenta una asistencia baja este mes (${metricas.asistenciaPct}%) con ${metricas.ausenciasPct}% de ausencias. Se recomienda conversar con el colaborador.`;
  }
  return `Aún no hay suficientes días evaluados este mes para generar un análisis de ${primerNombre}.`;
}

export function EmpleadoLibretaModal({
  employee,
  isOpen,
  onClose,
  dias,
  metricas,
  loading,
  anio,
  mes,
  onPrevMonth,
  onNextMonth,
}: EmpleadoLibretaModalProps) {
  // ✅ Padding de celdas vacías al inicio/fin del grid según el día de semana del
  // 1° y el último día del mes, para que cada fila de 7 sea siempre LUN→DOM real
  // (dias[].diaSemana ya viene 1=lunes..7=domingo desde el backend).
  const celdas = React.useMemo(() => {
    const leadingBlanks = dias.length > 0 ? dias[0].diaSemana % 7 : 0;
    const arr: (DiaCalendarioMensual | null)[] = [
      ...Array.from({ length: leadingBlanks }, () => null),
      ...dias,
    ];
    while (arr.length % 7 !== 0) arr.push(null);
    return arr;
  }, [dias]);

  // ✅ Paginación por semana calendario real (lunes a domingo): se parte el grid
  // ya alineado en bloques de 7, así cada página son los mismos 7 días que se ven
  // arriba en el calendario (antes se paginaba una lista filtrada de "actividad",
  // lo que mezclaba días de semanas distintas cuando había fines de semana/feriados
  // sin marca en medio).
  const semanas = React.useMemo(() => {
    const paginas: (DiaCalendarioMensual | null)[][] = [];
    for (let i = 0; i < celdas.length; i += 7) {
      paginas.push(celdas.slice(i, i + 7));
    }
    return paginas;
  }, [celdas]);

  // Registro de actividad: solo días laborables según el horario del empleado, ya vencidos. Semanas domingo → sábado.
  const semanasActividad = React.useMemo(
    () =>
      semanas
        .map((sem) =>
          sem.filter(
            (d): d is DiaCalendarioMensual =>
              !!d && !d.futuro && d.laborable !== false,
          ),
        )
        .filter((sem) => sem.length > 0),
    [semanas],
  );

  const [paginaActual, setPaginaActual] = React.useState(0);

  // Al cambiar de empleado o de mes se recalculan las semanas: si el mes mostrado
  // es el actual, abrir en la semana que contiene HOY (hora de Perú); si no,
  // mostrar la última semana con días reales del mes.
  React.useEffect(() => {
    const idxHoy = semanasActividad.findIndex((semana) =>
      semana.some((d) => esHoy(d.fecha)),
    );
    setPaginaActual(
      idxHoy >= 0 ? idxHoy : Math.max(0, semanasActividad.length - 1),
    );
  }, [semanasActividad]);

  if (!employee) return null;

  const totalPaginas = Math.max(1, semanasActividad.length);
  const diasSemanaActual = semanasActividad[paginaActual] ?? [];
  const puedeAnterior = paginaActual > 0;
  const puedeSiguiente = paginaActual < totalPaginas - 1;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent showCloseButton={false} className="w-[calc(100vw-2rem)] sm:max-w-[1100px] p-0 bg-white dark:bg-[#0b1120] rounded-3xl shadow-2xl border-none dark:border dark:border-white/10 overflow-hidden font-inter">
        <DialogTitle className="sr-only">Historial de Asistencia</DialogTitle>
        <div className="flex flex-col h-full max-h-[90vh] overflow-y-auto [scrollbar-width:thin] [scrollbar-color:rgb(203_213_225)_transparent] dark:[scrollbar-color:rgb(255_255_255/0.16)_transparent]">
          {/* Header */}
          <div className="p-6 border-b border-slate-100 dark:border-white/5 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="relative">
                <Avatar className="h-12 w-12 rounded-xl shadow-sm border border-slate-100 dark:border-white/10">
                  <AvatarImage src={getAvatarUrl(employee.photo) ?? undefined} alt={employee.name} className="object-cover" />
                  <AvatarFallback className="bg-amber-100 text-amber-800 font-bold rounded-xl dark:bg-amber-500/20 dark:text-amber-300">
                    {getInitials(employee.name)}
                  </AvatarFallback>
                </Avatar>
                <div className="absolute -bottom-1 -right-1 w-3.5 h-3.5 bg-green-500 border-2 border-white dark:border-[#0b1120] rounded-full"></div>
              </div>
              <div>
                <h2 className="text-lg font-black text-slate-900 dark:text-white leading-tight tracking-tight">{employee.name}</h2>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-300">{employee.role}</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex items-center gap-3 bg-slate-50 dark:bg-white/5 px-3 py-1.5 rounded-lg border border-slate-100 dark:border-white/10">
                <button
                  aria-label="Mes anterior"
                  title="Mes anterior"
                  onClick={onPrevMonth}
                  className="text-slate-500 hover:text-slate-700 dark:hover:text-white font-bold cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="text-xs font-bold text-slate-700 dark:text-slate-200 min-w-[110px] text-center">
                  {MESES[mes - 1]} {anio}
                </span>
                <button
                  aria-label="Mes siguiente"
                  title="Mes siguiente"
                  onClick={onNextMonth}
                  className="text-slate-500 hover:text-slate-700 dark:hover:text-white font-bold cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
              <DialogClose asChild>
                <button aria-label="Cerrar modal" title="Cerrar modal" className="text-slate-500 hover:text-slate-700 dark:hover:text-white cursor-pointer">
                  <X className="w-5 h-5" />
                </button>
              </DialogClose>
            </div>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-24">
              <Loader2 className="w-6 h-6 animate-spin text-[#0061bd] dark:text-[#38bdf8]" />
            </div>
          ) : (
            <>
              <div className="p-6 grid grid-cols-1 md:grid-cols-5 gap-8">
                <div className="md:col-span-3 space-y-4">
                  <div className="grid grid-cols-7 text-center mb-2">
                    {CABECERA_DOM_SAB.map(d => (
                      <div key={d} className="text-[10px] font-black text-slate-500 dark:text-slate-300 uppercase tracking-wider">{d}</div>
                    ))}
                  </div>

                  <div className="grid grid-cols-7 gap-2">
                    {celdas.map((d, i) =>
                      d ? (
                        <div
                          key={d.fecha}
                          title={ESTADO_LABEL[d.estado] || d.estado}
                          className={`p-2 border rounded-md text-xs font-bold text-center ${esHoy(d.fecha) ? "ring-2 ring-[#0061bd] dark:ring-[#38bdf8]" : ""} ${COLOR_STYLES[d.color] ?? COLOR_STYLES.gris}`}
                        >
                          <div>{new Date(d.fecha).getUTCDate()}</div>
                          <div className="mt-1 text-[9px] font-black uppercase truncate">{ESTADO_LABEL[d.estado] ?? ""}</div>
                        </div>
                      ) : (
                        <div key={`blank-${i}`} className="p-2 rounded-md opacity-0" />
                      ),
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-center gap-4 mt-6 text-[10px] font-bold text-slate-500 dark:text-slate-300">
                    <div className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-emerald-500"></span> Presente</div>
                    <div className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-amber-500"></span> Tarde</div>
                    <div className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-rose-500"></span> Ausente</div>
                    <div className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-violet-500"></span> Justificado</div>
                    <div className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-sky-500"></span> Feriado</div>
                    <div className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-emerald-500/50"></span> Libre (verde: sin faltas en la semana · rojo: hubo faltas)</div>
                  </div>
                </div>

                <div className="md:col-span-2 space-y-4">
                  <h3 className="text-[10px] font-black text-slate-500 dark:text-slate-300 uppercase tracking-wider flex items-center gap-2">
                    MÉTRICAS DE DESEMPEÑO
                  </h3>

                  <div className="bg-white dark:bg-white/5 border border-slate-100 dark:border-white/10 rounded-2xl p-4 flex items-center justify-between shadow-sm">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 flex items-center justify-center">
                        <UserCheck className="w-4 h-4" />
                      </div>
                      <span className="font-bold text-slate-700 dark:text-slate-200 text-sm">Asistencia</span>
                    </div>
                    <span className="font-black text-slate-900 dark:text-white">{metricas?.asistenciaPct ?? 0}%</span>
                  </div>

                  <div className="bg-white dark:bg-white/5 border border-slate-100 dark:border-white/10 rounded-2xl p-4 flex items-center justify-between shadow-sm">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-amber-50 dark:bg-amber-500/15 text-amber-600 dark:text-amber-300 flex items-center justify-center">
                        <Clock className="w-4 h-4" />
                      </div>
                      <span className="font-bold text-slate-700 dark:text-slate-200 text-sm">Tardanzas</span>
                    </div>
                    <span className="font-black text-slate-900 dark:text-white">{metricas?.tardanzasPct ?? 0}%</span>
                  </div>

                  <div className="bg-white dark:bg-white/5 border border-slate-100 dark:border-white/10 rounded-2xl p-4 flex items-center justify-between shadow-sm">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-rose-50 dark:bg-rose-500/15 text-rose-600 dark:text-rose-300 flex items-center justify-center">
                        <UserX className="w-4 h-4" />
                      </div>
                      <span className="font-bold text-slate-700 dark:text-slate-200 text-sm">Ausencias</span>
                    </div>
                    <span className="font-black text-slate-900 dark:text-white">{metricas?.ausenciasPct ?? 0}%</span>
                  </div>

                  <div className="bg-blue-50/50 dark:bg-[#0061bd]/10 border border-blue-100 dark:border-[#0061bd]/20 rounded-2xl p-4 mt-6">
                    <h4 className="text-[10px] font-black text-blue-600 dark:text-[#38bdf8] uppercase tracking-wider flex items-center gap-1.5 mb-2">
                      NOTA DE ANÁLISIS
                    </h4>
                    <p className="text-xs text-blue-900/70 dark:text-slate-300 font-medium leading-relaxed">
                      {metricas ? generarNotaAnalisis(employee.name, metricas) : "Sin datos suficientes este mes."}
                    </p>
                  </div>
                </div>
              </div>

              <div className="px-6 pb-6">
                <h3 className="text-[10px] font-black text-slate-500 dark:text-slate-300 uppercase tracking-wider flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    REGISTRO DE ACTIVIDAD · SEMANA DOM-SÁB
                  </div>
                  {semanasActividad.length > 0 && (
                    <div className="flex items-center gap-3 normal-case tracking-normal">
                      <button
                        type="button"
                        aria-label="Semana anterior"
                        title="Semana anterior"
                        onClick={() => setPaginaActual((p) => Math.max(0, p - 1))}
                        disabled={!puedeAnterior}
                        className="text-slate-500 hover:text-slate-700 dark:hover:text-white disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <span className="text-[10px] font-bold text-slate-500 dark:text-slate-300">
                        Semana {paginaActual + 1} de {totalPaginas}
                        {diasSemanaActual.length > 0 && (
                          <>
                            {" · "}
                            {fmtFecha(diasSemanaActual[0].fecha)}
                            {diasSemanaActual.length > 1
                              ? ` – ${fmtFecha(diasSemanaActual[diasSemanaActual.length - 1].fecha)}`
                              : ""}
                          </>
                        )}
                      </span>
                      <button
                        type="button"
                        aria-label="Semana siguiente"
                        title="Semana siguiente"
                        onClick={() => setPaginaActual((p) => Math.min(totalPaginas - 1, p + 1))}
                        disabled={!puedeSiguiente}
                        className="text-slate-500 hover:text-slate-700 dark:hover:text-white disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </h3>

                <div className="bg-white dark:bg-white/5 border border-slate-100 dark:border-white/10 rounded-2xl overflow-x-auto shadow-sm">
                  <table className="w-full min-w-[820px] text-left border-collapse whitespace-nowrap">
                    <thead className="bg-slate-50 dark:bg-white/5 border-b border-slate-100 dark:border-white/10">
                      <tr>
                        <th className="px-4 py-3 text-[10px] font-black text-slate-500 dark:text-slate-300 uppercase">DÍA</th>
                        <th className="px-4 py-3 text-[10px] font-black text-slate-500 dark:text-slate-300 uppercase">FECHA</th>
                        <th className="px-4 py-3 text-[10px] font-black text-slate-500 dark:text-slate-300 uppercase">ESTADO</th>
                        <th className="px-4 py-3 text-[10px] font-black text-slate-500 dark:text-slate-300 uppercase">ENTRADA</th>
                        <th className="px-4 py-3 text-[10px] font-black text-slate-500 dark:text-slate-300 uppercase">BREAK</th>
                        <th className="px-4 py-3 text-[10px] font-black text-slate-500 dark:text-slate-300 uppercase">ALMUERZO</th>
                        <th className="px-4 py-3 text-[10px] font-black text-slate-500 dark:text-slate-300 uppercase">SALIDA</th>
                        <th className="px-4 py-3 text-[10px] font-black text-slate-500 dark:text-slate-300 uppercase">HORAS</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                      {diasSemanaActual.length === 0 ? (
                        <tr>
                          <td colSpan={8} className="px-4 py-8 text-center text-xs font-bold text-slate-500 dark:text-slate-300 uppercase">
                            Sin días laborables en este mes
                          </td>
                        </tr>
                      ) : (
                        diasSemanaActual.map((r) => (
                          <tr key={r.fecha} className="hover:bg-slate-50 dark:hover:bg-white/5 transition-colors">
                            <td className="px-4 py-3 text-[10px] font-black text-slate-500 dark:text-slate-300 uppercase">
                              {DIAS_SEMANA_CORTO[r.diaSemana - 1]}
                            </td>
                            <td className="px-4 py-3">
                              <p className="text-sm font-bold text-slate-900 dark:text-white">{fmtFecha(r.fecha)}</p>
                              {esHoy(r.fecha) && (
                                <p className="text-[10px] font-medium text-slate-500 dark:text-slate-300">Hoy</p>
                              )}
                            </td>
                            <td className="px-4 py-3">
                              <Badge className={`font-black px-2 py-0.5 text-[9px] uppercase shadow-none border-none ${COLOR_STYLES[r.color] ?? COLOR_STYLES.gris}`}>
                                {ESTADO_LABEL[r.estado] ?? r.estado}
                              </Badge>
                            </td>
                            <td className={`px-4 py-3 text-sm font-bold ${r.tardanza ? "text-red-500 dark:text-red-400" : "text-slate-800 dark:text-slate-100"}`}>{fmtHora(r.entrada)}</td>
                            <td className="px-4 py-3 text-xs font-semibold text-slate-600 dark:text-slate-200 whitespace-nowrap">
                              {fmtHora(r.inicioBreak)} –{" "}
                              <span className={r.breakExcedido ? "font-black text-red-500 dark:text-red-400" : ""}>{fmtHora(r.finBreak)}</span>
                            </td>
                            <td className="px-4 py-3 text-xs font-semibold text-slate-600 dark:text-slate-200 whitespace-nowrap">
                              {fmtHora(r.inicioAlmuerzo)} –{" "}
                              <span className={r.almuerzoExcedido ? "font-black text-red-500 dark:text-red-400" : ""}>{fmtHora(r.finAlmuerzo)}</span>
                            </td>
                            <td className="px-4 py-3 text-sm font-semibold text-slate-700 dark:text-slate-200">{fmtHora(r.salida)}</td>
                            <td className="px-4 py-3 text-sm font-bold text-[#0061bd] dark:text-[#38bdf8]">
                              {calcularHoras(r.entrada, r.salida, esHoy(r.fecha))}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          <div className="border-t border-slate-100 dark:border-white/5 p-6 bg-slate-50 dark:bg-white/[0.02] flex justify-end items-center gap-4">
            <button onClick={() => onClose(false)} className="text-sm font-bold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer">
              Cerrar
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
