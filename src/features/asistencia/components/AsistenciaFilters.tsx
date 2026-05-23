import * as React from "react";
import { Search, Calendar as CalendarIcon } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

interface Props {
  searchTerm: string;
  onSearchChange: (term: string) => void;
  onClear: () => void;
  selectedDate: string;
}

export function AsistenciaFilters({ searchTerm, onSearchChange, onClear, selectedDate }: Props) {
  return (
    <Card className="border-none shadow-md rounded-md p-4 overflow-hidden">
      <div className="flex items-end gap-6">
        <div className="w-[200px] space-y-1.5 text-left">
          <label className="text-[10px] font-black text-slate-500 uppercase ml-1">Fecha de reporte</label>
          <div className="flex items-center gap-3 bg-slate-50 border border-slate-200 px-4 h-9 rounded-md text-xs font-bold text-slate-500">
            <CalendarIcon size={16} className="text-slate-400" /> {selectedDate}
          </div>
        </div>
        <div className="flex-1 space-y-1.5 text-left">
          <label className="text-[10px] font-black text-slate-500 uppercase ml-1">Búsqueda rápida</label>
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <Input 
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
              className="pl-12 h-9 bg-slate-50 border-slate-200 rounded-md text-xs font-medium placeholder:text-slate-400 shadow-sm" 
              placeholder="Ej: Ana Martinez..." 
            />
          </div>
        </div>
        <div className="flex gap-2">
          <Button className="bg-[#004a99] hover:bg-[#0061bd] text-white font-black text-[10px] px-6 h-9 rounded-md shadow-sm uppercase">
             BUSCAR
          </Button>
          <Button 
            variant="outline" 
            onClick={onClear}
            className="text-slate-500 font-black text-[10px] px-6 h-9 rounded-md border-slate-200 hover:bg-slate-100 shadow-sm uppercase"
          >
             LIMPIAR
          </Button>
        </div>
      </div>
    </Card>
  );
}
