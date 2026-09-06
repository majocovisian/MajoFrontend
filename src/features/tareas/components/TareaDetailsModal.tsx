  "use client";
  import {
    CalendarDays,
    FileText,
    History,
    UserRound,
    Download,
    ExternalLink,
  } from "lucide-react";
  import { Badge } from "@/components/ui/badge";
  import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
  } from "@/components/ui/dialog";
  import { Progress } from "@/components/ui/progress";
  import type { Tarea } from "@/types/tarea.types";
  import { urlArchivo } from "../services/tareasService";

  interface Props {
    isOpen: boolean;
    onClose: () => void;
    tarea: Tarea | null;
  }

  export function TareaDetailsModal({ isOpen, onClose, tarea }: Props) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="w-[min(980px,calc(100vw-2rem))]! max-w-[min(980px,calc(100vw-2rem))]! overflow-hidden rounded-md p-0 sm:max-w-[min(980px,calc(100vw-2rem))]!">
          <DialogHeader className="border-b border-slate-200 bg-slate-50 px-6 py-4 text-left dark:border-slate-800 dark:bg-slate-900">
            <DialogTitle className="flex items-center gap-2 text-lg font-black uppercase text-[#004a99]">
              <FileText size={20} />
              Detalle de tarea
            </DialogTitle>
            <DialogDescription>
              Información completa, entregables, evidencia e historial.
            </DialogDescription>
          </DialogHeader>

          {tarea && (
            <div className="grid max-h-[76vh] gap-4 overflow-y-auto p-5 lg:grid-cols-[1fr_320px]">
              <section className="space-y-4">
                <div className="rounded-md border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-950">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      {tarea.categoria && (
                        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#0061bd]">
                          {tarea.categoria}
                        </p>
                      )}
                      <h3 className="mt-1 text-xl font-black uppercase text-slate-900 dark:text-white">
                        {tarea.titulo}
                      </h3>
                    </div>
                    <Badge className="rounded-md bg-[#004a99] px-2 py-1 text-[10px] font-black uppercase text-white">
                      {tarea.estado}
                    </Badge>
                  </div>
                  <p className="mt-4 text-sm font-medium leading-6 text-slate-600 dark:text-slate-300">
                    {tarea.descripcion}
                  </p>
                </div>

                <div className="grid gap-3 md:grid-cols-2">
                  <Info
                    icon={UserRound}
                    label="Responsable"
                    value={`${tarea.asignadoA?.nombre ?? "—"} · ${tarea.asignadoA?.departamento ?? "—"}`}
                  />
                  <Info
                    icon={UserRound}
                    label="Supervisor"
                    value={`${tarea.supervisor?.nombre ?? "—"} · ${tarea.supervisor?.departamento ?? "—"}`}
                  />
                  <Info
                    icon={CalendarDays}
                    label="Creación"
                    value={tarea.fechaCreacion ?? "—"}
                  />
                  <Info
                    icon={CalendarDays}
                    label="Vencimiento"
                    value={tarea.fechaVencimiento ?? "—"}
                  />
                </div>

                <div className="rounded-md border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-950">
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                    Entregable esperado
                  </p>
                  <p className="mt-2 text-sm font-medium leading-6 text-slate-600 dark:text-slate-300">
                    {tarea.entregableEsperado}
                  </p>
                </div>

                {(tarea.comentarioEntrega || tarea.comentarioRevision) && (
                  <div className="grid gap-3 md:grid-cols-2">
                    {tarea.comentarioEntrega && (
                      <Note
                        label="Comentario de entrega"
                        value={tarea.comentarioEntrega}
                      />
                    )}
                    {tarea.comentarioRevision && (
                      <Note
                        label="Comentario de revisión"
                        value={tarea.comentarioRevision}
                      />
                    )}
                  </div>
                )}
              </section>

              <aside className="space-y-4">
                <div className="rounded-md border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-950">
                  <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest">
                    <span className="text-slate-400">Progreso</span>
                    <span className="text-[#004a99]">{tarea.progreso}%</span>
                  </div>
                  <Progress
                    value={tarea.progreso}
                    indicatorClassName="bg-[#004a99]"
                    className="mt-3 h-2 bg-slate-100"
                  />
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Badge className="rounded-md border border-slate-200 bg-slate-50 text-[10px] font-black uppercase text-slate-600">
                      {tarea.prioridad}
                    </Badge>
                    {tarea.categoria && (
                      <Badge className="rounded-md border border-slate-200 bg-slate-50 text-[10px] font-bold text-slate-500">
                        {tarea.categoria}
                      </Badge>
                    )}
                  </div>
                </div>

                <div className="rounded-md border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-950">
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                    Evidencias
                  </p>
                  <div className="mt-3 space-y-2">
                    {(tarea.evidencias ?? []).length === 0 ? (
                      <p className="text-sm font-semibold text-slate-500">
                        Sin evidencias adjuntas.
                      </p>
                    ) : (
                      (tarea.evidencias ?? []).map((evidencia) => {
                        const url = urlArchivo(evidencia.url);
                        return (
                          <div
                            key={evidencia.id}
                            className="flex items-center gap-2 rounded-md border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-900"
                          >
                            {url ? (
                              <a
                                href={url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="group min-w-0 flex-1"
                                title="Abrir en nueva pestaña"
                              >
                                <p className="truncate text-xs font-black text-slate-900 group-hover:text-[#004a99] group-hover:underline dark:text-white">
                                  <ExternalLink
                                    size={11}
                                    className="mr-1 inline"
                                  />
                                  {evidencia.nombre}
                                </p>
                                <p className="mt-1 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                                  {evidencia.tipo} · {evidencia.peso} · clic para
                                  ver
                                </p>
                              </a>
                            ) : (
                              <div className="min-w-0 flex-1">
                                <p className="truncate text-xs font-black text-slate-900 dark:text-white">
                                  {evidencia.nombre}
                                </p>
                                <p className="mt-1 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                                  {evidencia.tipo} · {evidencia.peso}
                                </p>
                              </div>
                            )}
                            {url && (
                              <a
                                href={url}
                                download={evidencia.nombre}
                                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-slate-200 bg-white text-[#004a99] hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-950"
                                title="Descargar"
                              >
                                <Download size={14} />
                              </a>
                            )}
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>

                <div className="rounded-md border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-950">
                  <p className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-400">
                    <History size={13} />
                    Historial
                  </p>
                  <div className="mt-3 space-y-2">
                    {(tarea.actividad ?? []).slice(0, 5).map((activity) => (
                      <div
                        key={activity.id}
                        className="border-l-2 border-[#004a99]/25 pl-3"
                      >
                        <p className="text-xs font-black text-slate-800 dark:text-white">
                          {activity.mensaje}
                        </p>
                        <p className="mt-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          {activity.autor} · {activity.fecha}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </aside>
            </div>
          )}
        </DialogContent>
      </Dialog>
    );
  }

  function Info({
    icon: Icon,
    label,
    value,
  }: {
    icon: React.ComponentType<{ size?: number; className?: string }>;
    label: string;
    value: string;
  }) {
    return (
      <div className="rounded-md border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-950">
        <p className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-slate-400">
          <Icon size={13} />
          {label}
        </p>
        <p className="mt-1 text-sm font-bold text-slate-800 dark:text-slate-100">
          {value}
        </p>
      </div>
    );
  }

  function Note({ label, value }: { label: string; value: string }) {
    return (
      <div className="rounded-md border border-[#004a99]/20 bg-[#004a99]/5 p-4">
        <p className="text-[10px] font-black uppercase tracking-widest text-[#004a99]">
          {label}
        </p>
        <p className="mt-2 text-sm font-semibold leading-6 text-slate-700 dark:text-slate-200">
          {value}
        </p>
      </div>
    );
  }
