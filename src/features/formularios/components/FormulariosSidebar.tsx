import * as React from "react";
import { Plus, Settings2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { CatalogoKey, CatalogoMeta } from "@/types/catalogo.types";

interface Props {
  categoria: CatalogoKey;
  setCategoria: (val: CatalogoKey) => void;
  catalogosMeta: CatalogoMeta[];
  currentMeta: CatalogoMeta;
  onAdd: (name: string) => void;
}

export function FormulariosSidebar({
  categoria,
  setCategoria,
  catalogosMeta,
  currentMeta,
  onAdd,
}: Props) {
  const [newOption, setNewOption] = React.useState("");

  const handleAdd = () => {
    if (newOption.trim()) {
      onAdd(newOption);
      setNewOption("");
    }
  };

  const groups = [...new Set(catalogosMeta.map((item) => item.group))];

  if (!currentMeta || !catalogosMeta.length) {
    return null; // O un skeleton/spinner pequeño
  }

  return (
    <div className="space-y-6 text-left">
      <Card className="rounded-3xl border border-slate-200 bg-white shadow-sm">
        <CardContent className="p-6 space-y-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#004a99] text-white">
            <Settings2 className="h-5 w-5" />
          </div>
          <div className="text-left">
            <h3 className="text-lg font-black uppercase leading-none text-slate-900">
              Catálogos de formularios
            </h3>
            <p className="mt-2 text-xs font-medium text-slate-500">
              Gestiona los valores que aparecen en selects de RRHH, empleados y
              registros.
            </p>
          </div>
          <Select
            value={categoria}
            onValueChange={(value) => setCategoria(value as CatalogoKey)}
          >
            <SelectTrigger className="h-11 w-full rounded-2xl border-slate-200 bg-white text-sm font-bold">
              <SelectValue placeholder="Seleccione..." />
            </SelectTrigger>
            <SelectContent>
              {groups.map((group) => (
                <div key={group}>
                  <p className="px-2 py-1 text-[10px] font-black uppercase tracking-widest text-slate-400">
                    {group}
                  </p>
                  {catalogosMeta
                    .filter((item) => item.group === group)
                    .map((item) => (
                      <SelectItem key={item.key} value={item.key}>
                        {item.label}
                      </SelectItem>
                    ))}
                </div>
              ))}
            </SelectContent>
          </Select>

          <div className="rounded-2xl border border-[#004a99]/15 bg-[#004a99]/5 p-4">
            <p className="text-[10px] font-black uppercase tracking-widest text-[#004a99]">
              {currentMeta.group}
            </p>
            <h4 className="mt-1 text-sm font-black uppercase text-slate-900">
              {currentMeta.label}
            </h4>
            <p className="mt-1 text-xs font-medium text-slate-500">
              {currentMeta.description}
            </p>
          </div>
        </CardContent>
      </Card>

      <Card className="rounded-3xl border border-slate-200 bg-white shadow-sm">
        <CardContent className="p-6 space-y-4">
          <div className="text-left">
            <h3 className="text-lg font-black uppercase leading-none text-slate-900">
              Agregar opción
            </h3>
            <p className="mt-2 text-xs font-medium text-slate-500">
              Añade un valor a &apos;{currentMeta.label}&apos;.
            </p>
          </div>
          <div className="flex gap-2">
            <Input
              placeholder="Nuevo valor"
              className="h-10 rounded-2xl border-slate-200 bg-white"
              value={newOption}
              onChange={(e) => setNewOption(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleAdd()}
            />
            <Button
              onClick={handleAdd}
              className="h-10 shrink-0 rounded-2xl bg-[#004a99] px-5 font-black text-white hover:bg-[#0061bd]"
            >
              <Plus className="w-4 h-4 mr-1" /> Añadir
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
