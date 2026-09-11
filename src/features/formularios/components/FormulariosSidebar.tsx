"use client";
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

  // 🚫 Filtramos "roles" exclusivamente para la vista
  const visibleCatalogos = React.useMemo(
    () => catalogosMeta.filter((item) => item.key !== "roles"),
    [catalogosMeta],
  );

  const handleAdd = () => {
    if (newOption.trim()) {
      onAdd(newOption);
      setNewOption("");
    }
  };

  // Usamos visibleCatalogos para agrupar
  const groups = [...new Set(visibleCatalogos.map((item) => item.group))];

  if (!currentMeta || !visibleCatalogos.length) {
    return null;
  }

  return (
    <div className="space-y-6 text-left">
      <Card className="rounded-2xl border-2 border-slate-300 bg-white shadow-sm transition-colors duration-200 dark:border-slate-800 dark:bg-slate-900">
        <CardContent className="p-6 space-y-4">
          <div className="text-left">
            <h3 className="text-lg font-black uppercase leading-none text-slate-900 dark:text-slate-100">
              Catálogos de formularios
            </h3>
            <p className="mt-2 text-xs font-medium text-slate-500 dark:text-slate-400">
              Gestiona los valores que aparecen en selects de RRHH, empleados y
              registros. 
            </p>
          </div>
          <Select
            value={categoria}
            onValueChange={(value) => setCategoria(value as CatalogoKey)}
          >
            <SelectTrigger className="h-11 w-full rounded-xl border-2 border-slate-300 bg-white text-sm font-bold transition-colors duration-200 hover:border-slate-400 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:hover:border-slate-600">
              <SelectValue placeholder="Seleccione..." />
            </SelectTrigger>
            <SelectContent className="dark:bg-slate-900 dark:border-slate-800 dark:text-slate-100">
              {groups.map((group) => (
                <div key={group}>
                  <p className="px-2 py-1 text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-500">
                    {group}
                  </p>
                  {/*  Aquí también usamos visibleCatalogos en lugar de catalogosMeta */}
                  {visibleCatalogos
                    .filter((item) => item.group === group)
                    .map((item) => (
                      <SelectItem
                        key={item.key}
                        value={item.key}
                        className="dark:focus:bg-slate-800 dark:focus:text-slate-100"
                      >
                        {item.label}
                      </SelectItem>
                    ))}
                </div>
              ))}
            </SelectContent>
          </Select>
          <div className="rounded-xl border-2 border-blue-700/30 bg-blue-700/10 p-4 transition-colors duration-200 dark:border-blue-500/30 dark:bg-blue-500/10">
            <p className="text-[10px] font-black uppercase tracking-widest text-blue-700 dark:text-blue-400">
              {currentMeta.group}
            </p>
            <h4 className="mt-1 text-sm font-black uppercase text-slate-900 dark:text-slate-100">
              {currentMeta.label}
            </h4>
            <p className="mt-1 text-xs font-medium text-slate-500 dark:text-slate-400">
              {currentMeta.description}
            </p>
          </div>
        </CardContent>
      </Card>
      <Card className="rounded-2xl border-2 border-slate-300 bg-white shadow-sm transition-colors duration-200 dark:border-slate-800 dark:bg-slate-900">
        <CardContent className="p-6 space-y-4">
          <div className="text-left">
            <h3 className="text-lg font-black uppercase leading-none text-slate-900 dark:text-slate-100">
              Agregar opción
            </h3>
            <p className="mt-2 text-xs font-medium text-slate-500 dark:text-slate-400">
              Añade un valor a &apos;{currentMeta.label}&apos;.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Input
              placeholder="Nuevo valor"
              className="h-11 flex-1 rounded-xl border-2 border-slate-300 bg-white transition-colors duration-200 hover:border-slate-400 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:hover:border-slate-600"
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
