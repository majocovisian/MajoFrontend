"use client";
import * as React from "react";
import { useJustificaciones } from "../hooks/useJustificaciones";
import { useLayoutSession } from "@/features/layout/hooks/useLayoutSession";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { JustificacionCard } from "./JustificacionCard";
import {
  JustificacionApproveModal,
  JustificacionRejectModal,
} from "./JustificacionModals";
import {
  JustificacionDocumentModal,
  downloadJustificacionPdf,
} from "./JustificacionDocumentModal";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type {
  EstadoJustificacion,
  Justificacion,
} from "@/types/justificacion.types";
import {
  CheckCircle2,
  Clock3,
  FileCheck2,
  FileText,
  XCircle,
  Loader2,
} from "lucide-react";

const deduplicarJustificaciones = (lista: Justificacion[]): Justificacion[] =>
  Array.from(
    new Map(
      lista.map((j) => [`${j.id}-${j.fechaInicio}-${j.estado}`, j]),
    ).values(),
  );

const PERU_TZ = "America/Lima";

/** YYYY-MM (hora de Perú) de una fecha ISO real. */
const mesPeru = (iso: string): string => {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat("en-CA", { timeZone: PERU_TZ })
    .format(d)
    .slice(0, 7);
};

const restarMes = (ym: string): string => {
  const [y, m] = ym.split("-").map(Number);
  return m === 1
    ? `${y - 1}-12`
    : `${y}-${String(m - 1).padStart(2, "0")}`;
};

const etiquetaMes = (ym: string): string => {
  const [y, m] = ym.split("-").map(Number);
  const t = new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString("es-PE", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
  return t.charAt(0).toUpperCase() + t.slice(1);
};

const estados: Array<{
  value: EstadoJustificacion;
  label: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  className: string;
}> = [
  {
    value: "pendiente",
    label: "Pendientes",
    icon: Clock3,
    className: "text-amber-600",
  },
  {
    value: "aprobado",
    label: "Aprobadas",
    icon: CheckCircle2,
    className: "text-emerald-600",
  },
  {
    value: "rechazado",
    label: "Desaprobadas",
    icon: XCircle,
    className: "text-red-600",
  },
];

const obtenerMasRecientes = (
  items: Justificacion[],
  limite: number = 5,
): Justificacion[] =>
  [...items]
    .sort((a, b) => {
      const fechaA = new Date(a.creadoEn).getTime();
      const fechaB = new Date(b.creadoEn).getTime();
      return fechaB - fechaA;
    })
    .slice(0, limite);

function JustificacionStateSection({
  estado,
  items,
  onApprove,
  onReject,
  onViewDocument,
  onDelete,
}: {
  estado: EstadoJustificacion;
  items: Justificacion[];
  onApprove: (justificacion: Justificacion) => void;
  onReject: (justificacion: Justificacion) => void;
  onViewDocument: (justificacion: Justificacion) => void;
  onDelete?: (justificacion: Justificacion) => void;
}) {
  const config = estados.find((item) => item.value === estado) ?? estados[0];
  const Icon = config.icon;
  return (
    <section className="flex h-full flex-col rounded-3xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Icon size={18} className={config.className} />
          <h2 className="text-sm font-black uppercase tracking-wide text-slate-900 dark:text-white">
            {config.label}
          </h2>
        </div>
        <Badge className="rounded-full bg-[#004a99]/10 px-3 py-1 text-[10px] font-black text-[#004a99] hover:bg-[#004a99]/10 dark:bg-[#5C9DFF]/20 dark:text-[#5C9DFF] dark:hover:bg-[#5C9DFF]/20">
          {items.length}
        </Badge>
      </div>
      {items.length === 0 ? (
        <div className="flex min-h-44 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50 text-center dark:border-slate-800 dark:bg-slate-900">
          <FileCheck2 size={28} className="text-slate-300 dark:text-slate-600" />
          <p className="mt-2 text-[11px] font-black uppercase tracking-widest text-slate-400">
            Sin registros
          </p>
        </div>
      ) : (
        <JustificacionesGrid
          items={items}
          onApprove={onApprove}
          onReject={onReject}
          onViewDocument={onViewDocument}
          onDelete={onDelete}
          columnsClassName="grid-cols-1"
        />
      )}
    </section>
  );
}

function JustificacionesGrid({
  items,
  onApprove,
  onReject,
  onViewDocument,
  onDelete,
  columnsClassName = "grid-cols-1 lg:grid-cols-2 xl:grid-cols-3",
}: {
  items: Justificacion[];
  onApprove: (justificacion: Justificacion) => void;
  onReject: (justificacion: Justificacion) => void;
  onViewDocument: (justificacion: Justificacion) => void;
  onDelete?: (justificacion: Justificacion) => void;
  columnsClassName?: string;
}) {
  return (
    <div className={`grid auto-rows-fr gap-4 ${columnsClassName}`}>
      {items.map((j) => (
        <JustificacionCard
          key={`${j.id}-${j.fechaInicio}-${j.estado}`}
          justificacion={j}
          onApprove={() => onApprove(j)}
          onReject={() => onReject(j)}
          onViewDocument={() => onViewDocument(j)}
          onDownloadDocument={() => downloadJustificacionPdf(j)}
          onDelete={onDelete ? () => onDelete(j) : undefined}
        />
      ))}
    </div>
  );
}

export function JustificacionesContainer() {
  const {
    justificacionesPorEstado: justificacionesPorEstadoRaw,
    selectedJustificacion,
    loading,
    isAprobarModalOpen,
    setIsAprobarModalOpen,
    isDesaprobarModalOpen,
    setIsDesaprobarModalOpen,
    isDocumentoModalOpen,
    setIsDocumentoModalOpen,
    approve,
    reject,
    remove,
    openApprove,
    openReject,
    openDocumento,
  } = useJustificaciones();

  const { role } = useLayoutSession();
  const esAdmin = role?.toLowerCase() === "admin";
  const [aEliminar, setAEliminar] = React.useState<Justificacion | null>(null);
  const [eliminando, setEliminando] = React.useState(false);
  const [errorEliminar, setErrorEliminar] = React.useState<string | null>(null);
  const handleDelete = esAdmin
    ? (j: Justificacion) => {
        setErrorEliminar(null);
        setAEliminar(j);
      }
    : undefined;

  const confirmarEliminar = async () => {
    if (!aEliminar) return;
    setEliminando(true);
    setErrorEliminar(null);
    try {
      await remove(aEliminar.id);
      setAEliminar(null);
    } catch (e: any) {
      setErrorEliminar(e?.message || "No se pudo eliminar la justificación");
    } finally {
      setEliminando(false);
    }
  };

  // Las aprobadas/desaprobadas solo se ven del mes en que se resolvieron: al terminar
  // el mes dejan de mostrarse (no se borran) y solo se puede consultar el mes anterior.
  // Las pendientes siempre se muestran.
  const mesActual = React.useMemo(() => mesPeru(new Date().toISOString()), []);
  const mesAnterior = React.useMemo(() => restarMes(mesActual), [mesActual]);
  const [verMesAnterior, setVerMesAnterior] = React.useState(false);
  const mesVisible = verMesAnterior ? mesAnterior : mesActual;

  const justificacionesPorEstado = React.useMemo(() => {
    const delMes = (lista: Justificacion[]) =>
      deduplicarJustificaciones(lista).filter(
        (j) =>
          mesPeru(j.raw?.fecha_respuesta ?? j.actualizadoEn ?? j.creadoEn) ===
          mesVisible,
      );
    return {
      pendiente: deduplicarJustificaciones(
        justificacionesPorEstadoRaw.pendiente,
      ),
      aprobado: delMes(justificacionesPorEstadoRaw.aprobado),
      rechazado: delMes(justificacionesPorEstadoRaw.rechazado),
    };
  }, [justificacionesPorEstadoRaw, mesVisible]);

  const [currentTime, setCurrentTime] = React.useState(new Date());
  React.useEffect(() => {
    const clock = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(clock);
  }, []);

  const formattedTime = currentTime
    .toLocaleTimeString("es-PE", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    })
    .replace("a. m.", "AM")
    .replace("p. m.", "PM");

  const formattedDate = currentTime.toLocaleDateString("es-PE", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="relative h-auto w-full animate-in fade-in space-y-6 bg-transparent p-4 font-inter duration-500 md:p-8">
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-md border border-slate-200 bg-white px-5 py-4 text-left shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex min-w-0 items-center gap-4 text-left">
          <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-md bg-[#004a99] text-white shadow-sm md:flex">
            <FileText size={22} />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] font-black uppercase tracking-[0.22em] text-[#0061bd] dark:text-blue-300">
              Control documentario
            </p>
            <h1 className="mt-1 truncate text-2xl font-black uppercase leading-none text-[#004a99] md:text-3xl dark:text-white">
              Gestión de Justificaciones
            </h1>
            <p className="mt-1 text-sm font-medium text-slate-500 dark:text-slate-300">
              Aprobación por estado y revisión documental
            </p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-2xl font-black leading-none text-[#004a99] tabular-nums md:text-3xl dark:text-white">
            {formattedTime}
          </p>
          <p className="mt-1 text-[11px] font-bold capitalize text-slate-500 dark:text-slate-300">
            {formattedDate}
          </p>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {estados.map(({ value, label, icon: Icon, className }) => (
          <div
            key={value}
            className="flex min-h-28 items-center rounded-3xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex w-full items-center justify-between">
              <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                  {label}
                </p>
                <p className="mt-1 text-3xl font-black leading-none text-slate-950 dark:text-white">
                  {justificacionesPorEstado[value].length}
                </p>
              </div>
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-50 dark:bg-slate-800">
                <Icon size={22} className={className} />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <p className="text-[11px] font-bold text-slate-500 dark:text-slate-300">
          Aprobadas y desaprobadas de{" "}
          <span className="font-black text-[#004a99] dark:text-[#5C9DFF]">
            {etiquetaMes(mesVisible)}
          </span>
          . Las pendientes se muestran siempre.
        </p>
        <div className="flex h-9 items-center gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
          {[
            { anterior: false, label: "Este mes" },
            { anterior: true, label: "Mes anterior" },
          ].map((op) => (
            <button
              key={op.label}
              type="button"
              onClick={() => setVerMesAnterior(op.anterior)}
              className={`h-7 cursor-pointer rounded-lg px-3 text-[10px] font-black uppercase tracking-wide transition-all ${
                verMesAnterior === op.anterior
                  ? "bg-white text-[#004a99] shadow-sm dark:bg-slate-700 dark:text-[#5C9DFF]"
                  : "text-slate-500 hover:text-slate-700 dark:text-slate-300 dark:hover:text-white"
              }`}
            >
              {op.label}
            </button>
          ))}
        </div>
      </div>

      <Tabs defaultValue="tablero" className="gap-4">
        <TabsList className="grid h-12 w-full grid-cols-4 overflow-hidden rounded-xl border border-slate-200 bg-white p-0 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <TabsTrigger
            value="tablero"
            className="h-full rounded-none border-b-2 border-transparent px-2 text-[11px] font-black uppercase text-slate-500 transition-colors hover:bg-slate-50 hover:text-[#004a99] data-active:border-[#004a99] data-active:bg-[#004a99]/5 data-active:text-[#004a99] data-active:shadow-none dark:text-slate-300 dark:hover:bg-slate-800 dark:data-active:bg-[#5C9DFF]/10 dark:data-active:text-[#5C9DFF] sm:text-xs"
          >
            Tablero
          </TabsTrigger>
          {estados.map((estado) => (
            <TabsTrigger
              key={estado.value}
              value={estado.value}
              className="h-full rounded-none border-b-2 border-transparent px-2 text-[11px] font-black uppercase text-slate-500 transition-colors hover:bg-slate-50 hover:text-[#004a99] data-active:border-[#004a99] data-active:bg-[#004a99]/5 data-active:text-[#004a99] data-active:shadow-none dark:text-slate-300 dark:hover:bg-slate-800 dark:data-active:bg-[#5C9DFF]/10 dark:data-active:text-[#5C9DFF] sm:text-xs"
            >
              {estado.label}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="tablero" className="mt-0">
          {loading ? (
            <div className="flex min-h-44 items-center justify-center rounded-3xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
              <Loader2 size={28} className="animate-spin text-[#004a99]" />
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
              {estados.map((estado) => (
                <JustificacionStateSection
                  key={estado.value}
                  estado={estado.value}
                  items={obtenerMasRecientes(
                    justificacionesPorEstado[estado.value],
                    5,
                  )}
                  onApprove={openApprove}
                  onReject={openReject}
                  onViewDocument={openDocumento}
                  onDelete={handleDelete}
                />
              ))}
            </div>
          )}
        </TabsContent>

        {estados.map((estado) => (
          <TabsContent key={estado.value} value={estado.value} className="mt-0">
            <section className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {React.createElement(estado.icon, {
                    size: 18,
                    className: estado.className,
                  })}
                  <h2 className="text-sm font-black uppercase tracking-wide text-slate-900 dark:text-white">
                    {estado.label}
                  </h2>
                </div>
                <Badge className="rounded-full bg-[#004a99]/10 px-3 py-1 text-[10px] font-black text-[#004a99] hover:bg-[#004a99]/10 dark:bg-[#5C9DFF]/20 dark:text-[#5C9DFF] dark:hover:bg-[#5C9DFF]/20">
                  {justificacionesPorEstado[estado.value].length}
                </Badge>
              </div>
              {justificacionesPorEstado[estado.value].length === 0 ? (
                <div className="flex min-h-44 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50 text-center dark:border-slate-800 dark:bg-slate-900">
                  <FileCheck2 size={28} className="text-slate-300 dark:text-slate-600" />
                  <p className="mt-2 text-[11px] font-black uppercase tracking-widest text-slate-400">
                    Sin registros
                  </p>
                </div>
              ) : (
                <JustificacionesGrid
                  items={justificacionesPorEstado[estado.value]}
                  onApprove={openApprove}
                  onReject={openReject}
                  onViewDocument={openDocumento}
                  onDelete={handleDelete}
                />
              )}
            </section>
          </TabsContent>
        ))}
      </Tabs>

      <JustificacionApproveModal
        isOpen={isAprobarModalOpen}
        onClose={() => setIsAprobarModalOpen(false)}
        justificacion={selectedJustificacion}
        onConfirm={(com) =>
          selectedJustificacion && approve(selectedJustificacion.id, com)
        }
      />
      <JustificacionRejectModal
        isOpen={isDesaprobarModalOpen}
        onClose={() => setIsDesaprobarModalOpen(false)}
        justificacion={selectedJustificacion}
        onConfirm={(mot) =>
          selectedJustificacion && reject(selectedJustificacion.id, mot)
        }
      />
      <Dialog
        open={!!aEliminar}
        onOpenChange={(open) => {
          if (!open && !eliminando) setAEliminar(null);
        }}
      >
        <DialogContent className="max-w-md rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 shadow-2xl dark:border-slate-700 dark:bg-slate-900 dark:text-white">
          <DialogHeader>
            <DialogTitle className="text-lg font-black text-red-600 dark:text-red-400">
              Eliminar justificación
            </DialogTitle>
            <DialogDescription className="text-sm text-slate-600 dark:text-slate-300">
              Se eliminará la justificación{" "}
              <strong>{aEliminar?.codigo}</strong> de{" "}
              <strong>{aEliminar?.empleado}</strong> junto con su documento
              adjunto. Esta acción no se puede deshacer.
            </DialogDescription>
          </DialogHeader>
          {errorEliminar && (
            <p className="text-xs font-bold text-red-500">{errorEliminar}</p>
          )}
          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={eliminando}
              onClick={() => setAEliminar(null)}
              className="rounded-full text-[11px] font-black uppercase"
            >
              Cancelar
            </Button>
            <Button
              type="button"
              disabled={eliminando}
              onClick={confirmarEliminar}
              className="rounded-full bg-red-600 text-[11px] font-black uppercase text-white hover:bg-red-700"
            >
              {eliminando ? "Eliminando..." : "Eliminar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <JustificacionDocumentModal
        isOpen={isDocumentoModalOpen}
        onClose={() => setIsDocumentoModalOpen(false)}
        justificacion={selectedJustificacion}
      />
    </div>
  );
}
