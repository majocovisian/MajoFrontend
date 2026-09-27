"use client";
import * as React from "react";
import { Plus, Settings2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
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
      <Card className="rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <CardContent className="p-6 space-y-4">
          <div className="text-left">
            <h3 className="text-lg font-black uppercase leading-none text-slate-900 dark:text-white">
              Catálogos de formularios
            </h3>
            <p className="mt-2 text-xs font-medium text-slate-500 dark:text-slate-400">
              Gestiona los valores que aparecen en selects de RRHH, empleados y
              registros.
            </p>
          </div>
          <select
            value={categoria}
            onChange={(e) => setCategoria(e.target.value as CatalogoKey)}
            className="flex h-10 w-full items-center justify-between rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-900 shadow-sm focus:outline-none focus:ring-2 focus:ring-[#0061bd] dark:border-slate-700 dark:bg-slate-900 dark:text-white cursor-pointer"
          >
            {groups.map((group) => (
              <optgroup key={group} label={group}>
                {visibleCatalogos
                  .filter((item) => item.group === group)
                  .map((item) => (
                    <option key={item.key} value={item.key}>
                      {item.label}
                    </option>
                  ))}
              </optgroup>
            ))}
          </select>
          <div className="rounded-xl border border-[#004a99]/20 bg-[#004a99]/5 p-4 dark:border-[#5C9DFF]/20 dark:bg-[#5C9DFF]/10">
            <p className="text-[10px] font-black uppercase tracking-widest text-[#004a99] dark:text-[#5C9DFF]">
              {currentMeta.group}
            </p>
            <h4 className="mt-1 text-sm font-black uppercase text-slate-900 dark:text-white">
              {currentMeta.label}
            </h4>
            <p className="mt-1 text-xs font-medium text-slate-500 dark:text-slate-400">
              {currentMeta.description}
            </p>
          </div>
        </CardContent>
      </Card>
      <Card className="rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <CardContent className="p-6 space-y-4">
          <div className="text-left">
            <h3 className="text-lg font-black uppercase leading-none text-slate-900 dark:text-white">
              Agregar opción
            </h3>
            <p className="mt-2 text-xs font-medium text-slate-500 dark:text-slate-400">
              Añade un valor a &apos;{currentMeta.label}&apos;.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Input
              placeholder="Nuevo valor"
              className="h-10 flex-1 rounded-xl border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              value={newOption}
              onChange={(e) => setNewOption(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleAdd()}
            />
            <Button
              onClick={handleAdd}
              className="h-10 shrink-0 rounded-full bg-[#004a99] px-5 font-black text-white hover:bg-[#0061bd]"
            >
              <Plus className="w-4 h-4 mr-1" /> Añadir
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
