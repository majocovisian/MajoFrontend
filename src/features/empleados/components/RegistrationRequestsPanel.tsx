"use client";

import { CheckCircle2, Trash2, UserRoundCheck, XCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { SolicitudRegistroEmpleado } from "@/types/empleado.types";

interface Props {
  requests: SolicitudRegistroEmpleado[];
  onApprove: (id: number) => void;
  onReject: (id: number) => void;
  onRemove: (id: number) => void;
}

const PERU_TZ = "America/Lima";

/** YYYY-MM-DD en hora de Perú de una fecha ISO. */
const diaPeru = (iso: string): string => {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat("en-CA", { timeZone: PERU_TZ }).format(d);
};

/** YYYY-MM-DD del lunes de la semana actual en hora de Perú. */
const inicioSemanaPeru = (): string => {
  const hoy = diaPeru(new Date().toISOString());
  const [y, m, d] = hoy.split("-").map(Number);
  const f = new Date(Date.UTC(y, m - 1, d));
  const iso = f.getUTCDay() === 0 ? 7 : f.getUTCDay();
  return new Date(f.getTime() - (iso - 1) * 86_400_000)
    .toISOString()
    .slice(0, 10);
};

export function RegistrationRequestsPanel({
  requests,
  onApprove,
  onReject,
  onRemove,
}: Props) {
  const pending = requests.filter((request) => request.estado === "Pendiente");
  // El historial solo muestra lo resuelto en la semana actual (lunes-domingo, hora de
  // Perú). Lo anterior se oculta, no se borra de la base de datos.
  const inicioSemana = inicioSemanaPeru();
  const reviewed = requests.filter((request) => {
    if (request.estado === "Pendiente") return false;
    const resuelta =
      request.fechaRespuesta ?? request.fechaSolicitud.replace(" ", "T");
    return diaPeru(resuelta) >= inicioSemana;
  });

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-700">
        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.28em] text-[#0061bd]">
            Auto-registros
          </p>
          <h2 className="mt-1 text-xl font-black uppercase text-slate-900 dark:text-slate-100">
            Solicitudes pendientes
          </h2>
          <p className="mt-1 text-sm font-medium text-slate-500 dark:text-slate-400">
            Revisa usuarios que se registraron con el código diario antes de
            habilitar su ingreso.
          </p>
        </div>
        <Badge className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 font-black text-amber-700 hover:bg-amber-50 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300 dark:hover:bg-amber-500/20">
          {pending.length} pendientes
        </Badge>
      </div>

      <div className="mt-4 grid gap-3">
        {pending.length > 0 ? (
          pending.map((request) => (
            <RequestCard
              key={request.id}
              request={request}
              onApprove={onApprove}
              onReject={onReject}
              onRemove={onRemove}
            />
          ))
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-sm font-bold text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400">
            No hay solicitudes pendientes por revisar.
          </div>
        )}
      </div>

      {reviewed.length > 0 && (
        <div className="mt-5">
          <p className="mb-3 text-[10px] font-black uppercase tracking-[0.25em] text-slate-400">
            Historial de esta semana
          </p>
          <div className="grid gap-2">
            {reviewed.map((request) => (
              <div
                key={request.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-800"
              >
                <div>
                  <p className="text-sm font-black uppercase text-slate-900 dark:text-slate-100">
                    {request.nombres} {request.apellidos}
                  </p>
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    {request.observacion ?? request.email}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge className="rounded-full bg-red-50 text-red-600 hover:bg-red-50 dark:bg-red-500/15 dark:text-red-300 dark:hover:bg-red-500/20">
                    {request.estado}
                  </Badge>
                  <Button
                    size="icon"
                    variant="outline"
                    className="h-8 w-8 rounded-full"
                    onClick={() => onRemove(request.id)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

function RequestCard({
  request,
  onApprove,
  onReject,
  onRemove,
}: {
  request: SolicitudRegistroEmpleado;
  onApprove: (id: number) => void;
  onReject: (id: number) => void;
  onRemove: (id: number) => void;
}) {
  return (
    <article className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#004a99] text-white">
            <UserRoundCheck className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base font-black uppercase text-slate-900 dark:text-slate-100">
              {request.nombres} {request.apellidos}
            </h3>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {request.email} · DNI {request.dni}
            </p>
            <div className="mt-3 grid gap-2 text-xs font-bold text-slate-600 dark:text-slate-300 sm:grid-cols-3">
              <span>{request.cargoSolicitado}</span>
              <span>{request.horarioSolicitado}</span>
              <span>{request.fechaSolicitud}</span>
            </div>
          </div>
        </div>
        <Badge className="rounded-full border border-[#004a99]/20 bg-[#004a99]/10 font-black text-[#004a99] hover:bg-[#004a99]/10 dark:border-blue-400/20 dark:bg-blue-400/10 dark:text-blue-300 dark:hover:bg-blue-400/20">
          {request.codigoUsado}
        </Badge>
      </div>

      <div className="mt-4 flex flex-wrap justify-end gap-2">
        <Button
          variant="outline"
          className="rounded-full font-bold text-red-600 hover:text-red-700 dark:border-slate-600 dark:bg-slate-900 dark:text-red-300"
          onClick={() => onReject(request.id)}
        >
          <XCircle className="mr-2 h-4 w-4" />
          Rechazar
        </Button>
        <Button
          variant="outline"
          className="rounded-full font-bold dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-700"
          onClick={() => onRemove(request.id)}
        >
          <Trash2 className="mr-2 h-4 w-4" />
          Borrar
        </Button>
        <Button
          className="rounded-full bg-[#004a99] font-black text-white hover:bg-[#0061bd]"
          onClick={() => onApprove(request.id)}
        >
          <CheckCircle2 className="mr-2 h-4 w-4" />
          Aprobar ingreso
        </Button>
      </div>
    </article>
  );
}
