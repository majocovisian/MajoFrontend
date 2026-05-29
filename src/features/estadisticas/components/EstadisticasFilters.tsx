import * as React from "react";
import { DarkSelect } from "@/components/ui/dark-select";
import { DarkCard } from "@/components/ui/dark-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { TIPOS_EMPLEADO, CARGOS, AREAS, EMPLEADOS_MOCK_LIST, ANIOS, MESES, DIAS_LIST } from "../constants/estadisticas.constants";
import { EstadisticaFiltros } from "@/types/estadisticas.types";

interface Props {
  filtros: EstadisticaFiltros;
  updateFiltro: (field: keyof EstadisticaFiltros, value: string) => void;
  onApply: () => void;
  onClear: () => void;
}

export function EstadisticasFilters({ filtros, updateFiltro, onApply, onClear }: Props) {
  return (
    <DarkCard title="Filtros de Búsqueda" subtitle="Personaliza tu análisis">
      <div className="flex flex-col gap-5">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 xl:grid-cols-7 gap-3">
          <DarkSelect
            label="Tipo Empleado"
            placeholder="Seleccione..."
            options={[{ value: "", label: "Todos" }, ...TIPOS_EMPLEADO.map(i => ({ value: i, label: i }))]}
            onValueChange={(val) => updateFiltro("tipoEmpleado", val)}
            value={filtros.tipoEmpleado}
          />
          <DarkSelect
            label="Cargo"
            placeholder="Seleccione..."
            options={[{ value: "", label: "Todos" }, ...CARGOS.map(i => ({ value: i, label: i }))]}
            onValueChange={(val) => updateFiltro("cargo", val)}
            value={filtros.cargo}
          />
          <DarkSelect
            label="Área"
            placeholder="Seleccione..."
            options={[{ value: "", label: "Todos" }, ...AREAS.map(i => ({ value: i, label: i }))]}
            onValueChange={(val) => updateFiltro("area", val)}
            value={filtros.area}
          />
          <DarkSelect
            label="Empleado"
            placeholder="Seleccione..."
            options={[{ value: "", label: "Todos" }, ...EMPLEADOS_MOCK_LIST.map(i => ({ value: i, label: i }))]}
            onValueChange={(val) => updateFiltro("empleado", val)}
            value={filtros.empleado}
          />
          <DarkSelect
            label="Año"
            placeholder="Seleccione..."
            options={ANIOS.map(i => ({ value: i, label: i }))}
            onValueChange={(val) => updateFiltro("anio", val)}
            value={filtros.anio}
          />
          <DarkSelect
            label="Mes"
            placeholder="Seleccione..."
            options={MESES}
            onValueChange={(val) => updateFiltro("mes", val)}
            value={filtros.mes}
          />
          <DarkSelect
            label="Día"
            placeholder="Seleccione..."
            options={[{ value: "", label: "Todos" }, ...DIAS_LIST.map(i => ({ value: i, label: i }))]}
            onValueChange={(val) => updateFiltro("dia", val)}
            value={filtros.dia}
          />
          <div className="space-y-1.5">
            <label className="text-[10px] font-black uppercase text-slate-500 dark:text-slate-300">Desde</label>
            <Input type="date" value={filtros.fechaDesde} onChange={(event) => updateFiltro("fechaDesde", event.target.value)} className="h-10 rounded-xl text-xs font-bold" />
          </div>
          <div className="space-y-1.5">
            <label className="text-[10px] font-black uppercase text-slate-500 dark:text-slate-300">Hasta</label>
            <Input type="date" value={filtros.fechaHasta} onChange={(event) => updateFiltro("fechaHasta", event.target.value)} className="h-10 rounded-xl text-xs font-bold" />
          </div>
        </div>

        <div className="flex gap-2 pt-4 border-t border-slate-200 dark:border-slate-700">
          <Button
            onClick={onApply}
            className="bg-[#004a99] hover:bg-[#0061bd] text-white font-black text-[10px] px-6 h-8 rounded-md shadow-sm uppercase"
          >
            Aplicar Filtro
          </Button>
          <Button
            onClick={onClear}
            variant="outline"
            className="text-slate-500 dark:text-slate-200 font-black text-[10px] px-6 h-8 rounded-md border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 shadow-sm uppercase"
          >
            Limpiar
          </Button>
        </div>
      </div>
    </DarkCard>
  );
}
