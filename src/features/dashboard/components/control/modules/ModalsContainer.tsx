// src/features/dashboard/components/control/modules/ModalsContainer.tsx
"use client";

import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogClose,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  FileText,
  Receipt,
  Trash2,
  Download,
  Plus,
  Send,
  UploadCloud,
  Clock,
  LogIn,
  Coffee,
  Utensils,
  LogOut,
  XCircle,
  CheckCircle2,
} from "lucide-react";
import { MESES } from "@/features/dashboard/constants/dashboard.constants";
import type { UseAttendanceLogicReturn } from "../hooks/useAttendanceLogic";
import { honorariosService } from "@/features/honorarios/services/honorariosService";
import type { MiEstadoHonorarios } from "@/features/honorarios/services/honorariosService";
import { FacturaEmpleadoModal } from "@/features/facturas/components/FacturaEmpleadoModal"; // 👈 NUEVO

interface ModalsContainerProps {
  showDocs: boolean;
  setShowDocs: (v: boolean) => void;
  showReceipts: boolean;
  setShowReceipts: (v: boolean) => void;
  selectedDayInfo: any;
  setSelectedDayInfo: (v: any) => void;
  showFactura: boolean; // 👈 NUEVO
  setShowFactura: (v: boolean) => void; // 👈 NUEVO
  logic: UseAttendanceLogicReturn;
}

export function ModalsContainer({
  showDocs,
  setShowDocs,
  showReceipts,
  setShowReceipts,
  selectedDayInfo,
  setSelectedDayInfo,
  showFactura, // 👈 NUEVO
  setShowFactura, // 👈 NUEVO
  logic,
}: ModalsContainerProps) {
  const [documentsList, setDocumentsList] = useState<any[]>([]);
  const [receiptsList, setReceiptsList] = useState<any[]>([]);
  const [newDocName, setNewDocName] = useState("");
  const [newDocCategory, setNewDocCategory] = useState("Otros");
  const [receiptMonth, setReceiptMonth] = useState("10");
  const [receiptNumber, setReceiptNumber] = useState("");
  const [receiptAmount, setReceiptAmount] = useState("");

  const { empData, selectedEmployee, convertirA24h } = logic;

  return (
    <>
      {/* MODAL DOCUMENTOS */}
      <Dialog open={showDocs} onOpenChange={setShowDocs}>
        <DialogContent className="max-w-2xl bg-white dark:bg-[#151c2c] border border-slate-200 dark:border-[#243049] text-slate-900 dark:text-white rounded-xl shadow-2xl p-6">
          <DialogHeader className="border-b border-slate-200 dark:border-[#243049] pb-4">
            <DialogTitle className="text-xl font-black text-sky-600 dark:text-[#00e5ff] flex items-center gap-2">
              <FileText size={24} /> Gestión de Documentos Personales
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Aquí puedes ver, descargar y cargar tus documentos y constancias
              de trabajo oficiales.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 my-4 max-h-[250px] overflow-y-auto pr-1">
            <h4 className="text-xs font-black uppercase text-slate-500 dark:text-slate-400 tracking-wider">
              Mis Documentos Registrados ({documentsList.length})
            </h4>
            <div className="flex flex-col gap-2">
              {documentsList.map((doc) => (
                <div
                  key={doc.id}
                  className="flex justify-between items-center bg-slate-50 dark:bg-[#0b0f19] border border-slate-200 dark:border-[#243049] rounded-lg p-3 hover:shadow-sm transition-shadow"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-sky-100 dark:bg-sky-950/40 rounded-lg text-sky-600 dark:text-sky-400">
                      <FileText size={18} />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-800 dark:text-white truncate max-w-[250px]">
                        {doc.name}
                      </p>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400 font-semibold">
                        {doc.category} · {doc.size} · Subido el {doc.date}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() =>
                        alert(`Simulando descarga de: ${doc.name}`)
                      }
                      className="text-slate-500 dark:text-slate-400 hover:text-sky-600 dark:hover:text-[#00e5ff] hover:bg-slate-100 dark:hover:bg-[#1a2336] h-8 w-8 rounded-lg cursor-pointer"
                      title="Descargar documento"
                    >
                      <Download size={16} />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => {
                        const filtered = documentsList.filter(
                          (d) => d.id !== doc.id,
                        );
                        setDocumentsList(filtered);
                        localStorage.setItem(
                          "majo_documents",
                          JSON.stringify(filtered),
                        );
                      }}
                      className="text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-[#1a2336] h-8 w-8 rounded-lg cursor-pointer"
                      title="Eliminar documento"
                    >
                      <Trash2 size={16} />
                    </Button>
                  </div>
                </div>
              ))}
              {documentsList.length === 0 && (
                <div className="text-center py-6 text-slate-400 border border-dashed border-slate-200 dark:border-[#243049] rounded-lg">
                  <p className="text-xs font-semibold">
                    No tienes documentos registrados en este momento.
                  </p>
                </div>
              )}
            </div>
          </div>
          <Separator className="bg-slate-200 dark:bg-[#243049] my-2" />
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newDocName.trim()) return;
              const newDoc = {
                id: Date.now().toString(),
                name: newDocName.endsWith(".pdf")
                  ? newDocName
                  : `${newDocName}.pdf`,
                category: newDocCategory,
                date: new Date().toISOString().split("T")[0],
                size: `${(Math.random() * 2 + 0.5).toFixed(1)} MB`,
              };
              const updated = [...documentsList, newDoc];
              setDocumentsList(updated);
              localStorage.setItem("majo_documents", JSON.stringify(updated));
              setNewDocName("");
              setNewDocCategory("Otros");
            }}
            className="space-y-4"
          >
            <h4 className="text-xs font-black uppercase text-slate-500 dark:text-slate-400 tracking-wider">
              Cargar Nuevo Documento (Simulado)
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-500 dark:text-slate-300 uppercase">
                  Nombre del Documento
                </label>
                <input
                  type="text"
                  placeholder="Ej. Constancia_Estudios"
                  value={newDocName}
                  onChange={(e) => setNewDocName(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-[#0b0f19] border border-slate-200 dark:border-[#243049] text-xs font-bold text-slate-800 dark:text-white rounded-lg h-9 px-3 outline-none focus:ring-1 focus:ring-sky-500 dark:focus:ring-[#00e5ff]"
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-500 dark:text-slate-300 uppercase">
                  Categoría
                </label>
                <Select
                  onValueChange={setNewDocCategory}
                  value={newDocCategory}
                >
                  <SelectTrigger className="w-full bg-slate-50 dark:bg-[#0b0f19] border border-slate-200 dark:border-[#243049] text-xs font-semibold text-slate-800 dark:text-white h-9 rounded-lg">
                    <SelectValue placeholder="Seleccione..." />
                  </SelectTrigger>
                  <SelectContent className="bg-white dark:bg-[#151c2c] border border-slate-200 dark:border-[#243049] text-slate-800 dark:text-white">
                    {[
                      "Contrato",
                      "CV",
                      "Identificación",
                      "Certificado",
                      "Otros",
                    ].map((cat) => (
                      <SelectItem
                        key={cat}
                        value={cat}
                        className="font-bold text-[11px] hover:bg-slate-100 dark:hover:bg-[#24334a]"
                      >
                        {cat}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="border border-dashed border-slate-200 dark:border-[#243049] rounded-lg p-3 text-center bg-slate-50 dark:bg-[#0b0f19]/30 flex flex-col justify-center items-center gap-1 hover:bg-slate-100/50 dark:hover:bg-[#0b0f19]/50 transition-colors">
              <UploadCloud
                size={24}
                className="text-slate-400 dark:text-slate-500"
              />
              <p className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase">
                Selección de Archivo Simulada
              </p>
              <p className="text-[9px] text-slate-400">
                El sistema procesará el archivo cargado de forma local.
              </p>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <DialogClose asChild>
                <Button
                  type="button"
                  variant="outline"
                  className="text-xs font-black uppercase tracking-wider rounded-lg h-9 px-4 border-slate-200 dark:border-[#243049] bg-white dark:bg-[#0b0f19] hover:bg-slate-100 dark:hover:bg-[#1e293b] cursor-pointer"
                >
                  Cerrar
                </Button>
              </DialogClose>
              <Button
                type="submit"
                className="text-xs font-black uppercase tracking-wider bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 text-white rounded-lg h-9 px-5 flex items-center gap-1.5 shadow-md shadow-sky-950/20 hover:scale-[1.02] transition-transform cursor-pointer"
              >
                <Plus size={14} /> Agregar Documento
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* MODAL RECIBOS POR HONORARIOS - CONECTADO AL BACKEND (SIN DESBORDE) */}
      <Dialog open={showReceipts} onOpenChange={setShowReceipts}>
        <DialogContent
          className="bg-white dark:bg-[#151c2c] border border-slate-200 dark:border-[#243049] text-slate-900 dark:text-white rounded-2xl shadow-2xl p-6 overflow-hidden"
          style={{
            width: "min(580px, calc(100vw - 2rem))",
            maxWidth: "min(580px, calc(100vw - 2rem))",
          }}
        >
          <DialogHeader className="border-b border-slate-200 dark:border-[#243049] pb-4">
            <DialogTitle className="text-xl font-black text-violet-600 dark:text-[#c084fc] flex items-center gap-2">
              <Receipt size={24} /> Pago de Honorarios
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Sube tu recibo por honorarios del mes actual.
            </DialogDescription>
          </DialogHeader>

          <RecibosHonorariosEmpleadoContent />
        </DialogContent>
      </Dialog>

      {/* MODAL DETALLE DEL DÍA */}
      <Dialog
        open={!!selectedDayInfo}
        onOpenChange={(open) => {
          if (!open) setSelectedDayInfo(null);
        }}
      >
        <DialogContent className="max-w-md bg-white dark:bg-[#151c2c] border border-slate-200 dark:border-[#243049] text-slate-900 dark:text-white rounded-xl shadow-2xl p-6">
          <DialogHeader className="border-b border-slate-200 dark:border-[#243049] pb-4">
            <DialogTitle className="text-xl font-black text-sky-600 dark:text-[#00e5ff] flex items-center gap-2">
              <Clock size={22} /> Registros del día {selectedDayInfo?.day}
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {selectedDayInfo && (
                <>
                  {MESES.find((m) => m.value === selectedDayInfo.mes)?.label}{" "}
                  {selectedDayInfo.anio} ·{" "}
                  <span className="font-bold text-slate-600 dark:text-slate-300">
                    {selectedEmployee}
                  </span>
                </>
              )}
            </DialogDescription>
          </DialogHeader>
          <div className="mt-4 space-y-3">
            {(() => {
              if (!selectedDayInfo) return null;
              const dayEntry = (empData?.calendar || []).find(
                (c: any) =>
                  c.dia === selectedDayInfo.day &&
                  c.mes === selectedDayInfo.mes &&
                  c.anio === selectedDayInfo.anio,
              );
              const reg = empData?.registeredTimes || {};
              const today = new Date();
              const isCurrentActiveDay =
                selectedDayInfo.day === today.getDate() &&
                selectedDayInfo.mes === String(today.getMonth() + 1) &&
                selectedDayInfo.anio === String(today.getFullYear());
              const records = [
                {
                  label: "Entrada",
                  icon: <LogIn size={15} className="text-emerald-500" />,
                  value: isCurrentActiveDay
                    ? reg.entrada
                    : dayEntry
                      ? dayEntry.valor
                      : null,
                },
                {
                  label: "Inicio Break",
                  icon: <Coffee size={15} className="text-amber-500" />,
                  value: isCurrentActiveDay ? reg.breakInicio : null,
                },
                {
                  label: "Fin Break",
                  icon: <Coffee size={15} className="text-amber-400" />,
                  value: isCurrentActiveDay ? reg.breakFin : null,
                },
                {
                  label: "Inicio Almuerzo",
                  icon: <Utensils size={15} className="text-orange-500" />,
                  value: isCurrentActiveDay ? reg.almuerzoInicio : null,
                },
                {
                  label: "Fin Almuerzo",
                  icon: <Utensils size={15} className="text-orange-400" />,
                  value: isCurrentActiveDay ? reg.almuerzoFin : null,
                },
                {
                  label: "Salida",
                  icon: <LogOut size={15} className="text-rose-500" />,
                  value: isCurrentActiveDay ? reg.salida : null,
                },
              ];
              const validRecords = records.filter(
                (r) => r.value && r.value !== "--:--",
              );
              if (validRecords.length === 0 && !dayEntry) {
                return (
                  <div className="flex flex-col items-center justify-center py-8 gap-3 text-center">
                    <XCircle
                      size={36}
                      className="text-slate-300 dark:text-slate-600"
                    />
                    <p className="text-sm font-bold text-slate-400 dark:text-slate-500">
                      Sin registros para este día
                    </p>
                    <p className="text-[11px] text-slate-400 dark:text-slate-600">
                      El colaborador no marcó asistencia.
                    </p>
                  </div>
                );
              }
              return (
                <div className="flex flex-col gap-2">
                  {dayEntry && (
                    <div
                      className={`text-[9px] font-black uppercase tracking-widest px-3 py-1.5 rounded-full border w-fit mb-1 ${dayEntry.tipo === "asistencia" ? "bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-600/30" : dayEntry.tipo === "tardanza" ? "bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-600/30" : "bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-600/30"}`}
                    >
                      Estado: {dayEntry.tipo}
                    </div>
                  )}
                  {validRecords.map((r, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between bg-slate-50 dark:bg-[#0b0f19] border border-slate-200 dark:border-[#243049] rounded-lg px-4 py-2.5"
                    >
                      <div className="flex items-center gap-2.5">
                        {r.icon}
                        <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
                          {r.label}
                        </span>
                      </div>
                      <span className="text-xs font-black text-slate-800 dark:text-white font-mono tabular-nums">
                        {r.value}
                      </span>
                    </div>
                  ))}
                </div>
              );
            })()}
          </div>
          <div className="flex justify-end mt-5 pt-4 border-t border-slate-200 dark:border-[#243049]">
            <DialogClose asChild>
              <Button
                type="button"
                variant="outline"
                className="text-xs font-black uppercase tracking-wider rounded-lg h-9 px-5 border-slate-200 dark:border-[#243049] bg-white dark:bg-[#0b0f19] hover:bg-slate-100 dark:hover:bg-[#1e293b] cursor-pointer"
              >
                Cerrar
              </Button>
            </DialogClose>
          </div>
        </DialogContent>
      </Dialog>

      {/* 🆕 MODAL VER FACTURA (empleado) */}
      <FacturaEmpleadoModal open={showFactura} onOpenChange={setShowFactura} />
    </>
  );
}

// ─── COMPONENTE INTERNO: Recibos Honorarios Empleado ───
function RecibosHonorariosEmpleadoContent() {
  const [estado, setEstado] = React.useState<MiEstadoHonorarios | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const [isUploading, setIsUploading] = React.useState(false);
  const [uploadMessage, setUploadMessage] = React.useState<string | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    async function load() {
      try {
        setIsLoading(true);
        const miEstado = await honorariosService.getMiEstado();
        setEstado(miEstado);
      } catch (error) {
        console.error("Error cargando honorarios:", error);
      } finally {
        setIsLoading(false);
      }
    }
    load();
  }, []);

  const handleFileSelect = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const files = event.target.files;
    if (!files || files.length === 0 || !estado) return;

    const archivosArray = Array.from(files);
    const tienePdf = archivosArray.some((f) => f.type === "application/pdf");

    if (!tienePdf) {
      setUploadMessage("❌ Debes incluir un archivo PDF");
      event.target.value = "";
      return;
    }

    try {
      setIsUploading(true);
      setUploadMessage(null);

      const resultado = await honorariosService.subirRecibo(
        archivosArray,
        estado.mesActual,
        estado.anioActual,
      );

      // 👇 FIX: acceso seguro a mensaje (evita error de TS)
      setUploadMessage(
        `✅ ${(resultado as any)?.mensaje || "Recibo subido correctamente"}`,
      );

      // Recargar estado
      const nuevoEstado = await honorariosService.getMiEstado();
      setEstado(nuevoEstado);
    } catch (error: any) {
      const msg = error?.response?.data?.message || "Error al subir el recibo";
      setUploadMessage(`❌ ${msg}`);
    } finally {
      setIsUploading(false);
      event.target.value = "";
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-12 gap-3">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-violet-500 border-t-transparent" />
        <p className="text-xs font-bold text-slate-400">Cargando...</p>
      </div>
    );
  }

  if (!estado) {
    return (
      <div className="py-8 text-center">
        <p className="text-sm font-bold text-red-500">
          Error al cargar la información
        </p>
      </div>
    );
  }

  return (
    <div className="my-4 w-full max-w-full space-y-4">
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,image/*"
        multiple
        className="hidden"
        onChange={handleFileSelect}
      />

      {/* Estado del mes actual */}
      <div
        className={`rounded-xl border p-4 ${
          estado.yaEnvio
            ? "border-emerald-200 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950/30"
            : "border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/30"
        }`}
      >
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
              Mes actual
            </p>
            <p className="text-lg font-black text-slate-900 dark:text-white">
              {estado.mesNombre} {estado.anioActual}
            </p>
          </div>
          <div
            className={`rounded-full px-3 py-1 text-[10px] font-black uppercase ${
              estado.yaEnvio
                ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-400"
                : "bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-400"
            }`}
          >
            {estado.yaEnvio ? "✅ Enviado" : "⏳ Pendiente"}
          </div>
        </div>

        {estado.yaEnvio && estado.recibo && (
          <div className="mt-3 flex items-center justify-between gap-3 rounded-lg bg-white/60 dark:bg-slate-900/40 p-3">
            <div className="flex min-w-0 flex-1 items-center gap-2">
              <FileText size={16} className="shrink-0 text-violet-500" />
              <div className="min-w-0">
                <p className="break-all text-xs font-bold text-slate-800 dark:text-white">
                  {estado.recibo.nombreArchivo || "Recibo enviado"}
                </p>
                <p className="text-[10px] text-slate-500">
                  Enviado el {estado.recibo.fecha}
                </p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() =>
                honorariosService.descargarRecibo(estado.recibo!.id)
              }
              className="h-8 w-8 shrink-0 rounded-lg text-slate-500 hover:text-violet-600"
              title="Descargar mi recibo"
            >
              <Download size={15} />
            </Button>
          </div>
        )}
      </div>

      {/* Botón subir o mensaje de ya enviado */}
      {estado.puedeSubir ? (
        <div className="space-y-3">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            className="w-full rounded-xl border-2 border-dashed border-violet-300 dark:border-violet-700 bg-violet-50/50 dark:bg-violet-950/20 p-6 text-center transition-all hover:border-violet-500 hover:bg-violet-100/50 dark:hover:bg-violet-950/40 disabled:opacity-50 cursor-pointer"
          >
            {isUploading ? (
              <div className="flex flex-col items-center gap-2">
                <div className="h-6 w-6 animate-spin rounded-full border-2 border-violet-500 border-t-transparent" />
                <p className="text-xs font-black text-violet-600 uppercase">
                  Subiendo...
                </p>
              </div>
            ) : (
              <>
                <UploadCloud
                  size={28}
                  className="mx-auto text-violet-400 mb-2"
                />
                <p className="text-xs font-black text-violet-600 dark:text-violet-400 uppercase">
                  Suba su recibo de honorarios
                </p>
                <p className="text-[10px] text-slate-400 mt-1">
                  Recuerde que tiene una oportunidad por mes para subir su recibo.
                </p>
              </>
            )}
          </button>

          {uploadMessage && (
            <p
              className={`text-xs font-bold text-center ${
                uploadMessage.startsWith("✅")
                  ? "text-emerald-600"
                  : "text-red-500"
              }`}
            >
              {uploadMessage}
            </p>
          )}
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 dark:border-[#243049] bg-slate-50 dark:bg-[#0b0f19] p-4 text-center">
          <CheckCircle2 size={24} className="mx-auto text-emerald-500 mb-2" />
          <p className="text-xs font-black text-slate-600 dark:text-slate-300 uppercase">
            Ya enviaste tu recibo de {estado.mesNombre}
          </p>
          <p className="text-[10px] text-slate-400 mt-1">
            El botón se habilitará el 1 del próximo mes.
          </p>
        </div>
      )}

      {/* Footer */}
      <div className="flex justify-end pt-2">
        <DialogClose asChild>
          <Button
            type="button"
            variant="outline"
            className="text-xs font-black uppercase tracking-wider rounded-lg h-9 px-4 border-slate-200 dark:border-[#243049] bg-white dark:bg-[#0b0f19] hover:bg-slate-100 dark:hover:bg-[#1e293b] cursor-pointer"
          >
            Cerrar
          </Button>
        </DialogClose>
      </div>
    </div>
  );
}