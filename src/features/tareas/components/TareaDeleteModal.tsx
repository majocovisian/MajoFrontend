import * as React from "react";
import { Trash2, Calendar as CalendarIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tarea } from "@/types/tarea.types";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  tarea: Tarea | null;
  onConfirm: () => void;
}

export function TareaDeleteModal({ isOpen, onClose, tarea, onConfirm }: Props) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[550px] p-0 overflow-hidden border-none shadow-2xl rounded-2xl text-left bg-white">
        <DialogHeader className="p-4 border-b bg-white">
          <DialogTitle className="text-sm font-bold text-slate-700 text-left uppercase">Eliminar Tarea</DialogTitle>
        </DialogHeader>

        <div className="p-6 space-y-6 bg-white text-left">
          {tarea && (
            <>
              <div className="bg-[#fee2e2] p-4 rounded-xl flex items-center gap-4 border border-red-100">
                <Avatar className="h-12 w-12 border-2 border-white shadow-sm">
                  <AvatarImage src={`https://api.dicebear.com/7.x/initials/svg?seed=${tarea.asignadoA}`} />
                  <AvatarFallback>{tarea.asignadoA[0]}</AvatarFallback>
                </Avatar>
                <div>
                  <h4 className="font-black text-slate-800 text-xl leading-none uppercase">{tarea.asignadoA}</h4>
                  <p className="text-sm font-bold text-slate-500 mt-1 uppercase tracking-tight">
                    ID: {tarea.id} • Depto. Operaciones
                  </p>
                </div>
              </div>

              <div className="flex justify-between items-start">
                <div className="space-y-1 text-left">
                  <label className="text-xs font-black text-slate-800 uppercase tracking-wider">Trabajo a Eliminar</label>
                </div>
                <div className="text-right space-y-1">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-tighter">FECHA SOLICITADA</label>
                  <div className="flex items-center gap-1 text-sm font-bold text-[#004a99]">
                    <CalendarIcon size={14} className="text-blue-500" /> {tarea.fechaCreacion}
                  </div>
                </div>
              </div>

              <div className="space-y-2 mt-[-10px] text-left">
                <label className="text-xs font-black text-slate-300 uppercase tracking-widest text-left block">DESCRIPCIÓN</label>
                <p className="text-base text-slate-500 font-medium border-l-2 border-slate-100 pl-3 py-1">
                  {tarea.titulo}
                </p>
              </div>

              <div className="bg-red-50 p-4 rounded-lg">
                <p className="text-sm text-red-600 font-bold">¿Estás seguro de que deseas eliminar esta tarea de forma permanente?</p>
              </div>
            </>
          )}
        </div>

        <div className="p-4 bg-white flex justify-end gap-3 border-t">
          <Button 
            variant="ghost" 
            className="bg-[#dfe7ef] hover:bg-[#cfd9e5] text-slate-600 font-bold text-sm px-8 h-11 rounded-lg"
            onClick={onClose}
          >
            Cancelar
          </Button>
          <Button 
            className="bg-[#ff0000] hover:bg-red-700 text-white font-bold text-sm px-6 h-11 gap-2 rounded-lg shadow-md shadow-red-200"
            onClick={onConfirm}
          >
            <Trash2 size={16} /> Eliminar tarea
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
