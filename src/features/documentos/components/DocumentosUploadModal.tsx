import * as React from "react";
import { UploadCloud, File } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { supervisores } from "@/mocks/chat.mock";
import { AREAS_DOCUMENTOS, MESES_DOCUMENTOS } from "../constants/documento.constants";
import { documentosService } from "../services/documentosService";
import { Documento } from "@/types/documento.types";

interface Props {
  onSuccess: (doc: Documento) => void;
}

export function DocumentosUploadModal({ onSuccess }: Props) {
  const [open, setOpen] = React.useState(false);
  const [file, setFile] = React.useState<File | null>(null);
  const [isUploading, setIsUploading] = React.useState(false);
  const [selectedSupervisor, setSelectedSupervisor] = React.useState("");
  const [selectedArea, setSelectedArea] = React.useState("");
  const [selectedMes, setSelectedMes] = React.useState("");
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleUpload = async () => {
    if (!file || !selectedSupervisor || !selectedArea || !selectedMes) {
      alert("Por favor completa todos los campos");
      return;
    }
    
    setIsUploading(true);
    try {
      const supData = supervisores.find((s: {id: string; nombre: string; avatar?: string}) => s.id === selectedSupervisor);
      const newDoc = await documentosService.uploadDocumento(file, {
        supervisorId: selectedSupervisor,
        supervisor: supData?.nombre || "Supervisor",
        area: selectedArea.toUpperCase(),
        mes: selectedMes,
        foto: supData?.avatar || ""
      });

      onSuccess(newDoc);
      setOpen(false);
      setFile(null);
    } catch (error) {
      console.error(error);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="bg-[#5d8df1] hover:bg-[#4a7ad8] text-white gap-2 px-8 py-7 rounded-xl font-bold shadow-xl transition-all hover:scale-105 active:scale-95">
          <UploadCloud className="h-6 w-6" /> Subir Nuevo Archivo
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[450px] rounded-3xl border-none shadow-2xl">
        <DialogHeader className="text-left">
          <DialogTitle className="text-2xl font-black text-[#00a3e0] uppercase tracking-tighter text-left">Cargar Nuevo Documento</DialogTitle>
          <DialogDescription className="font-bold text-slate-400 italic text-left">Asigna el archivo al supervisor correspondiente.</DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-4 text-left">
          <div className="space-y-1">
            <label className="text-[10px] font-black uppercase text-slate-400 ml-1">Subido por (Admin):</label>
            <Input disabled value="Keneth David" className="bg-slate-50 border-slate-200 font-bold h-11" />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-black uppercase text-slate-400 ml-1">Supervisor Destino:</label>
            <Select onValueChange={setSelectedSupervisor}>
              <SelectTrigger className="h-11 border-slate-200 font-bold"><SelectValue placeholder="Seleccionar supervisor" /></SelectTrigger>
              <SelectContent>
                {supervisores.map((sup: {id: string; nombre: string; avatar?: string}) => (<SelectItem key={sup.id} value={sup.id} className="font-bold">{sup.nombre}</SelectItem>))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase text-slate-400 ml-1">Área:</label>
              <Select onValueChange={setSelectedArea}>
                <SelectTrigger className="h-11 border-slate-200 font-bold"><SelectValue placeholder="Área" /></SelectTrigger>
                <SelectContent>
                  {AREAS_DOCUMENTOS.map(a => (<SelectItem key={a.id} value={a.id} className="font-bold uppercase text-[10px]">{a.label}</SelectItem>))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase text-slate-400 ml-1">Mes Periodo:</label>
              <Select onValueChange={setSelectedMes}>
                <SelectTrigger className="h-11 border-slate-200 font-bold"><SelectValue placeholder="Mes" /></SelectTrigger>
                <SelectContent>
                  {MESES_DOCUMENTOS.map(m => (<SelectItem key={m.id} value={m.id} className="font-bold">{m.label}</SelectItem>))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-black uppercase text-slate-400 ml-1">Archivo PDF:</label>
            <input title="Seleccionar archivo PDF" type="file" ref={fileInputRef} onChange={(e) => { if(e.target.files?.[0]) setFile(e.target.files[0]) }} className="hidden" accept=".pdf" />
            <div 
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all ${file ? 'border-[#00a3e0] bg-blue-50' : 'border-slate-200 bg-slate-50 hover:border-[#00a3e0]'}`}
            >
              {file ? (
                <div className="flex flex-col items-center gap-1">
                  <File className="h-8 w-8 text-[#00a3e0]" /><p className="text-xs font-black text-slate-700 truncate w-full px-4">{file.name}</p>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-1">
                  <UploadCloud className="h-8 w-8 text-slate-300" /><p className="text-xs font-bold text-slate-500">Haz clic para cargar PDF</p>
                </div>
              )}
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button onClick={handleUpload} disabled={isUploading} className="w-full bg-[#00a3e0] hover:bg-[#0089bd] font-black h-12 rounded-xl shadow-lg uppercase tracking-tight transition-all active:scale-95">
            {isUploading ? "Procesando archivo..." : "Cargar Documento a la Tabla"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
