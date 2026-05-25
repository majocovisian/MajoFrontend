import * as React from "react";
import { Plus } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from "@/components/ui/select";

interface Props {
  categoria: string;
  setCategoria: (val: string) => void;
  onAdd: (name: string) => void;
}

export function FormulariosSidebar({ categoria, setCategoria, onAdd }: Props) {
  const [newOption, setNewOption] = React.useState("");

  const handleAdd = () => {
    if (newOption.trim()) {
      onAdd(newOption);
      setNewOption("");
    }
  };

  const categoriaLabel = categoria === 'bancos' ? 'Bancos' : categoria === 'departamentos' ? 'Departamentos' : 'Cargos';

  return (
    <div className="space-y-6 text-left">
      <Card className="bg-white/90 backdrop-blur-xl border-none shadow-xl rounded-2xl">
        <CardContent className="p-6 space-y-4">
          <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center mb-2">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="7" height="7" x="14" y="3" rx="1"/><path d="M10 21V8a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-5a1 1 0 0 0-1-1H3"/></svg>
          </div>
          <div className="text-left">
            <h3 className="font-bold text-slate-900 text-lg leading-none">Seleccionar Categoría</h3>
            <p className="text-xs text-slate-500 mt-2">Elija el campo que desea modificar para actualizar sus valores permitidos.</p>
          </div>
          <Select value={categoria} onValueChange={setCategoria}>
            <SelectTrigger className="w-full bg-white border-slate-200 h-11 text-sm font-medium">
              <SelectValue placeholder="Seleccione..." />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="bancos">BANCOS</SelectItem>
              <SelectItem value="departamentos">DEPARTAMENTOS</SelectItem>
              <SelectItem value="cargos">CARGOS</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      <Card className="bg-white/90 backdrop-blur-xl border-none shadow-xl rounded-2xl">
        <CardContent className="p-6 space-y-4">
          <div className="text-left">
            <h3 className="font-bold text-slate-900 text-lg leading-none">Agregar Nueva Opción</h3>
            <p className="text-xs text-slate-500 mt-2">Añada un nuevo valor a la lista de &apos;{categoriaLabel}&apos;</p>
          </div>
          <div className="flex gap-2">
            <Input 
              placeholder={categoria === 'bancos' ? "Ej. Pichincha" : "Nuevo valor"} 
              className="bg-white border-slate-200 h-10 shadow-inner"
              value={newOption}
              onChange={(e) => setNewOption(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
            />
            <Button onClick={handleAdd} className="bg-[#0061bd] hover:bg-[#004b93] text-white px-5 h-10 font-semibold shadow-md shrink-0">
              <Plus className="w-4 h-4 mr-1" /> Añadir
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
