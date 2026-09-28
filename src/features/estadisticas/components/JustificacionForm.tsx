import * as React from "react";
import { useState, useRef } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { FileUp, X, Loader2 } from "lucide-react";

// Datos que el formulario entrega al padre (sin departamento/solicita, con rango y 1 archivo)
export interface JustificacionFormData {
  tipo_justificacion: string;
  fecha_inicio: string;
  fecha_fin: string;
  motivo: string;
  archivo: File | null;
}

// Categorias fijas para el select de tipo (una sola linea por entrada, tecnico)
const TIPOS_JUSTIFICACION = [
  "Enfermedad",
  "Trámite personal",
  "Permiso personal",
  "Cita médica",
  "Otro",
];

interface Props {
  // Valores iniciales opcionales (ej. fecha pre-rellenada desde el dia clickeado en el calendario)
  value?: Partial<JustificacionFormData>;
  onChange?: (data: JustificacionFormData) => void;
  // Empleado solo lectura (se muestra pero no se edita; el id lo decide el padre)
  empleadoNombre?: string;
}

export function JustificacionForm({ value, onChange, empleadoNombre }: Props) {
  const [isUploading, setIsUploading] = useState(false);
  const [file, setFile] = useState<File | null>(value?.archivo ?? null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState<
    Omit<JustificacionFormData, "archivo">
  >({
    tipo_justificacion: value?.tipo_justificacion ?? "",
    fecha_inicio: value?.fecha_inicio ?? "",
    fecha_fin: value?.fecha_fin ?? "",
    motivo: value?.motivo ?? "",
  });

  // Actualiza un campo de texto/select y notifica al padre
  const handleInputChange = (field: keyof typeof formData, val: string) => {
    const newFormData = { ...formData, [field]: val };
    setFormData(newFormData);
    onChange?.({ ...newFormData, archivo: file });
  };

  // Selecciona UN solo archivo (limite del schema)
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selected = e.target.files[0];
      setIsUploading(true);
      setTimeout(() => {
        setFile(selected);
        onChange?.({ ...formData, archivo: selected });
        setIsUploading(false);
      }, 600);
    }
  };

  // Quita el archivo seleccionado
  const removeFile = () => {
    setFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
    onChange?.({ ...formData, archivo: null });
  };

  return (
    <div className="space-y-4 animate-in fade-in slide-in-from-top-2 duration-300">
      {/* Empleado (solo lectura) */}
      {empleadoNombre && (
        <div className="space-y-1.5">
          <Label className="text-[10px] font-black uppercase text-slate-500 dark:text-slate-300">Empleado</Label>
          <Input
            className="h-10 text-xs font-bold bg-slate-50 dark:bg-slate-800 dark:text-white"
            value={empleadoNombre}
            readOnly
          />
        </div>
      )}

      {/* Tipo de justificacion (select) */}
      <div className="space-y-1.5">
        <Label className="text-[10px] font-black uppercase text-slate-500 dark:text-slate-300">Tipo de justificación</Label>
        <select
          value={formData.tipo_justificacion}
          onChange={(e) =>
            handleInputChange("tipo_justificacion", e.target.value)
          }
          className="flex h-10 w-full items-center justify-between rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-900 shadow-sm focus:outline-none focus:ring-2 focus:ring-[#0061bd] dark:border-slate-700 dark:bg-slate-900 dark:text-white cursor-pointer"
        >
          <option value="">Seleccione un tipo...</option>
          {TIPOS_JUSTIFICACION.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </div>

      {/* Rango de fechas: Desde / Hasta */}
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label className="text-[10px] font-black uppercase text-slate-500 dark:text-slate-300">Desde</Label>
          <Input
            type="date"
            className="h-10 text-xs font-bold border-slate-200 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            value={formData.fecha_inicio}
            onChange={(e) => handleInputChange("fecha_inicio", e.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <Label className="text-[10px] font-black uppercase text-slate-500 dark:text-slate-300">Hasta</Label>
          <Input
            type="date"
            className="h-10 text-xs font-bold border-slate-200 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            value={formData.fecha_fin}
            onChange={(e) => handleInputChange("fecha_fin", e.target.value)}
          />
        </div>
      </div>

      {/* Detalle / motivo (texto libre) */}
      <div className="space-y-1.5">
        <Label className="text-[10px] font-black uppercase text-slate-500 dark:text-slate-300">Detalle</Label>
        <Textarea
          className="w-full min-h-20 p-3 rounded-xl border border-slate-200 text-sm focus:border-[#0061bd] focus:ring-1 focus:ring-[#0061bd] outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          placeholder="Describe el motivo de la justificación..."
          value={formData.motivo}
          onChange={(e) => handleInputChange("motivo", e.target.value)}
        />
      </div>

      {/* UN solo documento */}
      <div className="space-y-1.5">
        <Label className="text-[10px] font-black uppercase text-slate-500 dark:text-slate-300">
          Documento (PDF o foto, máx. 1)
        </Label>
        <input
          type="file"
          ref={fileInputRef}
          className="hidden"
          onChange={handleFileChange}
          accept="image/*,.pdf"
        />

        {!file ? (
          <div
            onClick={() => fileInputRef.current?.click()}
            className="border border-dashed border-slate-300 dark:border-slate-700 rounded-xl py-3 flex flex-col items-center justify-center cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800 transition-all text-slate-400"
          >
            {isUploading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <FileUp className="w-5 h-5 mb-1" />
            )}
            <p className="text-[10px] font-bold uppercase">
              Seleccionar archivo
            </p>
          </div>
        ) : (
          <div className="flex items-center justify-between bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 px-3 py-2 rounded-xl text-xs shadow-sm">
            <span className="truncate max-w-70 text-slate-600 dark:text-slate-300 font-medium">
              {file.name}
            </span>
            <button
              onClick={(e) => {
                e.stopPropagation();
                removeFile();
              }}
              className="text-slate-400 hover:text-red-500 ml-2"
            >
              <X size={14} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
