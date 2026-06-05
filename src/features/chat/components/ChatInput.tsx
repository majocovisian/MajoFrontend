import * as React from "react";
import Image from "next/image";
import { Bell, ImagePlus, Paperclip, Send, X, Edit3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { ChatAttachment } from "@/types/chat.types";

interface Props {
  mensaje: string;
  setMensaje: (val: string) => void;
  onEnviar: (e: React.FormEvent, adjuntos?: ChatAttachment[]) => void;
  editandoId: number | null;
  cancelarEdicion: () => void;
}

function formatFileSize(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function ChatInput({ mensaje, setMensaje, onEnviar, editandoId, cancelarEdicion }: Props) {
  const [adjuntos, setAdjuntos] = React.useState<ChatAttachment[]>([]);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const addFiles = (files: FileList | null) => {
    if (!files?.length) return;
    const next = Array.from(files).map((file) => ({
      id: `${file.name}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: file.name,
      type: file.type.startsWith("image/") ? "imagen" as const : "archivo" as const,
      url: URL.createObjectURL(file),
      size: formatFileSize(file.size),
    }));
    setAdjuntos((prev) => [...prev, ...next]);
  };

  const handleSubmit = (event: React.FormEvent) => {
    onEnviar(event, adjuntos);
    setAdjuntos([]);
  };

  const sendNotificationTemplate = () => {
    setMensaje("Notificación: por favor revisa este mensaje y confirma recepción.");
  };

  return (
    <div className="shrink-0 border-t border-slate-200 bg-white p-5">
      {editandoId && (
        <div className="mx-auto mb-2 flex max-w-4xl items-center justify-between rounded-t-2xl border border-b-0 border-slate-200 bg-[#004a99]/5 px-4 py-2">
          <div className="flex items-center gap-2 text-[#004a99]">
            <Edit3 size={14} />
            <span className="text-[10px] font-black uppercase">Editando mensaje</span>
          </div>
          <button title="Cancelar edición" onClick={cancelarEdicion} className="text-slate-400 hover:text-red-500">
            <X size={14} />
          </button>
        </div>
      )}

      {adjuntos.length > 0 && (
        <div className="mx-auto mb-2 flex max-w-4xl flex-wrap gap-2">
          {adjuntos.map((item) => (
            <span key={item.id} className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2 text-[10px] font-black uppercase text-slate-600">
              {item.type === "imagen" ? (
                <Image src={item.url} alt={item.name} width={36} height={36} unoptimized className="h-9 w-9 rounded-xl object-cover" />
              ) : (
                <Paperclip className="h-4 w-4 text-[#004a99]" />
              )}
              <span className="max-w-40 truncate">{item.name}</span>
              <button type="button" title="Quitar adjunto" onClick={() => setAdjuntos((prev) => prev.filter((adjunto) => adjunto.id !== item.id))}>
                <X className="h-3 w-3 text-slate-400" />
              </button>
            </span>
          ))}
        </div>
      )}

      <form onSubmit={handleSubmit} className={`mx-auto flex max-w-4xl items-center gap-2 border border-slate-200 bg-slate-50 p-2.5 shadow-inner ${editandoId ? "rounded-b-3xl" : "rounded-3xl"}`}>
        <input ref={fileInputRef} type="file" accept=".pdf,.doc,.docx,.xls,.xlsx,.png,.jpg,.jpeg" className="hidden" multiple onChange={(event) => addFiles(event.target.files)} />

        <Button type="button" title="Adjuntar imagen o archivo" variant="ghost" size="icon" className="rounded-full text-slate-400 hover:text-[#004a99]" onClick={() => fileInputRef.current?.click()}>
          <ImagePlus className="h-5 w-5" />
        </Button>
        <Button type="button" title="Plantilla de notificación" variant="ghost" size="icon" className="rounded-full text-slate-400 hover:text-amber-500" onClick={sendNotificationTemplate}>
          <Bell className="h-5 w-5" />
        </Button>

        <Input
          value={mensaje}
          onChange={(e) => setMensaje(e.target.value)}
          placeholder={editandoId ? "Modifica tu mensaje..." : "Escribe un mensaje..."}
          className="h-10 flex-1 border-none bg-transparent font-bold text-slate-700 shadow-none focus-visible:ring-0"
        />
        <Button type="submit" className={`${editandoId ? "bg-emerald-500 hover:bg-emerald-600" : "bg-[#004a99] hover:bg-[#0061bd]"} ml-2 h-10 rounded-2xl px-5 text-[10px] font-black uppercase text-white shadow-sm`}>
          {editandoId ? "Guardar" : "Enviar"}
          <Send className="ml-2 h-4 w-4" />
        </Button>
      </form>
    </div>
  );
}
