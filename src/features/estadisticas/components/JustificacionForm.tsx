import * as React from "react";
import { useState, useRef } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea"; 
import { FileUp, X, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface JustificacionFormData {
  departamento: string;
  fecha: string;
  motivo: string;
  solicita: string;
  detalle: string;
  archivos: File[];
}

interface Props {
  value?: JustificacionFormData;
  onChange?: (data: JustificacionFormData) => void;
}

export function JustificacionForm({ value, onChange }: Props) {
  const [isUploading, setIsUploading] = useState(false);
  const [files, setFiles] = useState<File[]>(value?.archivos || []);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState<Omit<JustificacionFormData, 'archivos'>>({
    departamento: value?.departamento || '',
    fecha: value?.fecha || '',
    motivo: value?.motivo || '',
    solicita: value?.solicita || '',
    detalle: value?.detalle || '',
  });

  const handleInputChange = (field: keyof typeof formData, val: string) => {
    const newFormData = { ...formData, [field]: val };
    setFormData(newFormData);
    onChange?.({ ...newFormData, archivos: files });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const selectedFiles = Array.from(e.target.files);
      setIsUploading(true);
      setTimeout(() => {
        const newFiles = [...files, ...selectedFiles];
        setFiles(newFiles);
        onChange?.({ ...formData, archivos: newFiles });
        setIsUploading(false);
      }, 1000);
    }
  };

  const removeFile = (index: number) => {
    const newFiles = files.filter((_, i) => i !== index);
    setFiles(newFiles);
    onChange?.({ ...formData, archivos: newFiles });
  };

  return (
    <div className="space-y-4 animate-in fade-in slide-in-from-top-2 duration-300">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1">
          <Label className="text-xs text-slate-500">Departamento</Label>
          <Input 
            className="h-10 text-sm" 
            value={formData.departamento}
            onChange={(e) => handleInputChange('departamento', e.target.value)}
          />
        </div>
        <div className="space-y-1">
          <Label className="text-xs text-slate-500">Fecha de Creación</Label>
          <Input 
            type="date" 
            className="h-10 text-sm"
            value={formData.fecha}
            onChange={(e) => handleInputChange('fecha', e.target.value)}
          />
        </div>
      </div>

      <div className="space-y-1">
        <Label className="text-xs text-slate-500">Motivo</Label>
        <Input 
          className="h-10 text-sm"
          value={formData.motivo}
          onChange={(e) => handleInputChange('motivo', e.target.value)}
        />
      </div>

      <div className="space-y-1">
        <Label className="text-xs text-slate-500">Solicita</Label>
        <Input 
          className="h-10 text-sm"
          value={formData.solicita}
          onChange={(e) => handleInputChange('solicita', e.target.value)}
        />
      </div>

      <div className="space-y-1">
        <Label className="text-xs text-slate-500">Detalle</Label>
        <Textarea 
          className="w-full min-h-[80px] p-3 rounded-lg border border-slate-200 text-sm focus:border-blue-500 outline-none"
          value={formData.detalle}
          onChange={(e) => handleInputChange('detalle', e.target.value)}
        />
      </div>

      <div className="space-y-1">
        <Label className="text-xs text-slate-500">Documentos (PDF, Fotos)</Label>
        <input type="file" multiple ref={fileInputRef} className="hidden" onChange={handleFileChange} accept="image/*,.pdf" />

        <div 
          onClick={() => fileInputRef.current?.click()}
          className="border border-dashed border-slate-300 rounded-lg py-3 flex flex-col items-center justify-center cursor-pointer hover:bg-slate-50 transition-all text-slate-400"
        >
          {isUploading ? <Loader2 className="w-5 h-5 animate-spin" /> : <FileUp className="w-5 h-5 mb-1" />}
          <p className="text-[10px] font-bold uppercase">Seleccionar archivos</p>
        </div>

        {files.length > 0 && (
          <div className="mt-2 space-y-1 max-h-[80px] overflow-y-auto pr-1">
            {files.map((file, index) => (
              <div key={index} className="flex items-center justify-between bg-slate-50 border border-slate-100 px-2 py-1.5 rounded text-[10px] shadow-sm">
                <span className="truncate max-w-[280px] text-slate-600 font-medium">{file.name}</span>
                <button onClick={(e) => { e.stopPropagation(); removeFile(index); }} className="text-slate-400 hover:text-red-500 ml-2">
                  <X size={12} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}