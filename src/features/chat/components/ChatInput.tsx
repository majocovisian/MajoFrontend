import * as React from "react";
import { Smile, Send, Mic, Paperclip, X, Edit3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface Props {
  mensaje: string;
  setMensaje: (val: string) => void;
  onEnviar: (e: React.FormEvent) => void;
  editandoId: number | null;
  cancelarEdicion: () => void;
}

export function ChatInput({ mensaje, setMensaje, onEnviar, editandoId, cancelarEdicion }: Props) {
  const [grabando, setGrabando] = React.useState(false);

  return (
    <div className="p-6 bg-white border-t border-slate-100 shrink-0">
      {editandoId && (
        <div className="max-w-4xl mx-auto mb-2 flex items-center justify-between bg-slate-100 px-4 py-2 rounded-t-xl border-x border-t border-slate-200">
           <div className="flex items-center gap-2 text-[#6c74eb]">
              <Edit3 size={14}/>
              <span className="text-[10px] font-black uppercase">Editando mensaje</span>
           </div>
           <button title="Cancelar edición" onClick={cancelarEdicion} className="text-slate-400 hover:text-red-500"><X size={14}/></button>
        </div>
      )}
      <form onSubmit={onEnviar} className={`flex items-center gap-3 bg-slate-50 p-2.5 max-w-4xl mx-auto border border-slate-200 shadow-inner transition-all ${editandoId ? 'rounded-b-2xl rounded-t-none border-t-0' : 'rounded-[20px]'}`}>
        <Button type="button" title="Emojis" variant="ghost" size="icon" className="text-slate-400 hover:text-orange-400"><Smile /></Button>
        <Input 
          value={mensaje}
          onChange={(e) => setMensaje(e.target.value)}
          placeholder={editandoId ? "Modifica tu mensaje..." : "Escribe un mensaje..."} 
          className="border-none bg-transparent focus-visible:ring-0 shadow-none font-bold text-slate-600 h-10 flex-1" 
        />
        <div className="flex items-center gap-1">
          <Button type="button" title="Grabar audio" variant="ghost" size="icon" className={grabando ? "text-red-500 animate-pulse" : "text-slate-400"} onClick={() => setGrabando(!grabando)}><Mic className="h-5 w-5" /></Button>
          <Button type="button" title="Adjuntar archivo" variant="ghost" size="icon" className="text-slate-400"><Paperclip className="h-5 w-5" /></Button>
          <Button type="submit" className={`${editandoId ? 'bg-green-500 hover:bg-green-600' : 'bg-[#00a3e0] hover:bg-[#0089bd]'} rounded-xl px-6 h-10 font-black uppercase text-[10px] ml-2 shadow-md transition-all active:scale-95`}>
            {editandoId ? "Guardar" : (mensaje.trim() ? "Enviar" : "Ok")} <Send className="ml-2 h-4 w-4" />
          </Button>
        </div>
      </form>
    </div>
  );
}
