import * as React from "react";
import { File, Send, UploadCloud, UsersRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { Equipo } from "@/types/equipo.types";
import type { Documento } from "@/types/documento.types";
import { AREAS_DOCUMENTOS, MESES_DOCUMENTOS } from "../constants/documento.constants";
import { documentosService } from "../services/documentosService";

interface Props {
  equipos: Equipo[];
  onSuccess: (doc: Documento) => void;
}

export function DocumentosUploadModal({ equipos, onSuccess }: Props) {
  const [open, setOpen] = React.useState(false);
  const [file, setFile] = React.useState<File | null>(null);
  const [isUploading, setIsUploading] = React.useState(false);
  const [selectedEquipoId, setSelectedEquipoId] = React.useState("");
  const [selectedArea, setSelectedArea] = React.useState("");
  const [selectedMes, setSelectedMes] = React.useState("mayo_2026");
  const [descripcion, setDescripcion] = React.useState("");
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const selectedEquipo = equipos.find((equipo) => equipo.id === selectedEquipoId);

  const handleUpload = async () => {
    if (!file || !selectedEquipo || !selectedArea || !selectedMes) return;

    setIsUploading(true);
    try {
      const newDoc = await documentosService.uploadDocumento({
        file,
        equipoId: selectedEquipo.id,
        area: selectedArea,
        mes: selectedMes,
        descripcion,
        subidoPor: "Supervisor",
        subidoPorRol: "supervisor",
      });

      onSuccess(newDoc);
      setOpen(false);
      setFile(null);
      setSelectedEquipoId("");
      setDescripcion("");
      setSelectedArea("");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="h-10 rounded-full bg-[#004a99] px-5 text-xs font-black uppercase text-white shadow-sm hover:bg-[#0061bd]">
          <UploadCloud className="mr-2 h-4 w-4" />
          Enviar archivo a equipo
        </Button>
      </DialogTrigger>
      <DialogContent className="!w-[min(860px,calc(100vw-2rem))] !max-w-[min(860px,calc(100vw-2rem))] overflow-hidden rounded-3xl border border-slate-200 bg-slate-50 p-0 shadow-2xl dark:border-slate-700 dark:bg-slate-900 sm:!max-w-[min(860px,calc(100vw-2rem))]">
        <DialogHeader className="border-b border-slate-100 bg-white px-6 py-5 text-left dark:border-slate-700 dark:bg-slate-900">
          <DialogTitle className="flex items-center gap-2 text-2xl font-black uppercase leading-none text-[#004a99] dark:text-[#5C9DFF]">
            <Send className="h-5 w-5" />
            Distribuir archivo
          </DialogTitle>
          <DialogDescription className="mt-2 text-sm font-medium text-slate-500 dark:text-slate-400">
            Selecciona un supervisor con equipo. El archivo quedará disponible para todos los empleados de ese equipo.
          </DialogDescription>
        </DialogHeader>

        <div className="grid max-h-[70vh] gap-5 overflow-y-auto p-6 lg:grid-cols-[1fr_280px]">
          <div className="space-y-4">
            <Field label="Equipo / supervisor destino">
              <Select value={selectedEquipoId} onValueChange={(value) => {
                const equipo = equipos.find((item) => item.id === value);
                setSelectedEquipoId(value);
                setSelectedArea(equipo?.campania ?? "");
              }}>
                <SelectTrigger className="h-10 rounded-xl border-slate-200 bg-white font-bold dark:border-slate-700 dark:bg-slate-900 dark:text-white">
                  <SelectValue placeholder="Selecciona supervisor con equipo" />
                </SelectTrigger>
                <SelectContent>
                  {equipos.map((equipo) => (
                    <SelectItem key={equipo.id} value={equipo.id}>
                      {equipo.supervisor.nombre} · {equipo.nombre}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>

            <Field label="Archivo">
              <input
                title="Seleccionar archivo"
                type="file"
                ref={fileInputRef}
                onChange={(event) => {
                  if (event.target.files?.[0]) setFile(event.target.files[0]);
                }}
                className="hidden"
                accept=".pdf,.doc,.docx,.xls,.xlsx,.png,.jpg,.jpeg"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className={`flex w-full flex-col items-center justify-center gap-2 rounded-3xl border-2 border-dashed p-8 text-center transition ${
                  file
                    ? "border-[#004a99] bg-[#004a99]/5 dark:border-[#5C9DFF] dark:bg-[#5C9DFF]/10"
                    : "border-slate-200 bg-white hover:border-[#004a99]/40 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-[#5C9DFF]/40"
                }`}
              >
                {file ? (
                  <>
                    <File className="h-9 w-9 text-[#004a99] dark:text-[#5C9DFF]" />
                    <span className="max-w-full truncate text-sm font-black text-slate-800 dark:text-white">{file.name}</span>
                    <span className="text-xs font-bold uppercase text-slate-400">{file.type || "Archivo"} · listo para enviar</span>
                  </>
                ) : (
                  <>
                    <UploadCloud className="h-9 w-9 text-slate-300 dark:text-slate-600" />
                    <span className="text-sm font-black text-slate-700 dark:text-slate-300">Haz clic para cargar archivo</span>
                    <span className="text-xs font-bold text-slate-400">PDF, Word, Excel o imagen</span>
                  </>
                )}
              </button>
            </Field>
          </div>

          <aside className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <p className="text-[10px] font-black uppercase tracking-[0.28em] text-[#0061bd] dark:text-[#5C9DFF]">Resumen de envío</p>
            {selectedEquipo ? (
              <div className="mt-4 space-y-4">
                <div>
                  <p className="text-xs font-black uppercase text-slate-400">Supervisor</p>
                  <p className="mt-1 text-sm font-black text-slate-900 dark:text-white">{selectedEquipo.supervisor.nombre}</p>
                </div>
                <div>
                  <p className="text-xs font-black uppercase text-slate-400">Equipo</p>
                  <p className="mt-1 text-sm font-black text-slate-900 dark:text-white">{selectedEquipo.nombre}</p>
                </div>
                <div className="rounded-2xl border border-[#004a99]/15 bg-[#004a99]/5 p-4 dark:border-[#5C9DFF]/20 dark:bg-[#5C9DFF]/10">
                  <p className="flex items-center gap-2 text-xs font-black uppercase text-[#004a99] dark:text-[#5C9DFF]">
                    <UsersRound className="h-4 w-4" />
                    {selectedEquipo.miembros.length} destinatarios
                  </p>
                  <div className="mt-3 max-h-48 space-y-2 overflow-y-auto pr-1">
                    {selectedEquipo.miembros.map((miembro) => (
                      <p key={miembro.id} className="truncate text-xs font-bold text-slate-600 dark:text-slate-300">
                        {miembro.codigo} · {miembro.nombre}
                      </p>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <p className="mt-4 text-sm font-medium text-slate-500 dark:text-slate-400">
                Selecciona un equipo para visualizar los empleados que recibirán el archivo.
              </p>
            )}
          </aside>
        </div>

        <DialogFooter className="border-t border-slate-100 bg-white px-6 py-4 dark:border-slate-700 dark:bg-slate-900">
          <Button
            onClick={handleUpload}
            disabled={isUploading || !file || !selectedEquipo || !selectedArea || !selectedMes}
            className="w-full rounded-full bg-[#004a99] font-black uppercase text-white hover:bg-[#0061bd] sm:w-auto"
          >
            {isUploading ? "Enviando archivo..." : "Enviar al equipo"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <Label className="text-[10px] font-black uppercase text-slate-500 dark:text-slate-300">{label}</Label>
      {children}
    </div>
  );
}
