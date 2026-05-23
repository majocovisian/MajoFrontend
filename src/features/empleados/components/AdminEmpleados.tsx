"use client";

import * as React from "react";
import { Plus, RotateCcw, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { useClock } from "@/hooks/use-clock";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { cn } from "@/lib/utils";
import type { Empleado } from "@/types/empleado.types";
import { CalendarDayStatus } from "@/types/asistencia.types";

import { EMPLEADO_TIPOS, EMPLEADO_CARGOS, EMPLEADO_AREAS, EMPLEADO_ESTADOS } from "../constants/empleados.constants";
import { useEmpleados } from "../hooks/useEmpleados";
import { useEmpleadoForm } from "../hooks/useEmpleadoForm";
import { empleadosService } from "../services/empleadosService";

import { EmpleadosKpis } from "./EmpleadosKpis";
import { EmpleadosTable } from "./EmpleadosTable";
import { EmpleadoViewModal } from "./EmpleadoViewModal";
import { EmpleadoFormModal } from "./EmpleadoFormModal";
import { EmpleadoLibretaModal } from "./EmpleadoLibretaModal";

export function AdminEmpleados() {
  const {
    empleados,
    filteredEmployees,
    searchTerm, setSearchTerm,
    filterTipo, setFilterTipo,
    filterCargo, setFilterCargo,
    filterArea, setFilterArea,
    filterEstado, setFilterEstado,
    dateDesde, setDateDesde,
    dateHasta, setDateHasta,
    resetFilters,
    deleteEmpleado
  } = useEmpleados();

  const { formattedTime, formattedDate } = useClock();

  // Modals state
  const [isViewModalOpen, setIsViewModalOpen] = React.useState(false);
  const [selectedEmployee, setSelectedEmployee] = React.useState<Empleado | null>(null);

  const [isAddEditModalOpen, setIsAddEditModalOpen] = React.useState(false);
  const [isEditing, setIsEditing] = React.useState(false);
  const [editingEmployee, setEditingEmployee] = React.useState<Empleado | null>(null);

  const [isBookModalOpen, setIsBookModalOpen] = React.useState(false);
  const [selectedBookEmployee, setSelectedBookEmployee] = React.useState<Empleado | null>(null);
  const [calendarDays, setCalendarDays] = React.useState(empleadosService.getMockCalendarDays());

  const updateDayStatus = (id: string, newStatus: CalendarDayStatus) => {
    setCalendarDays(prev => prev.map(d => d.id === id ? { ...d, status: newStatus } : d));
  };

  const handleOpenAddEdit = (e?: Empleado) => {
    if (e) {
      setEditingEmployee(e);
      setIsEditing(true);
    } else {
      setEditingEmployee(null);
      setIsEditing(false);
    }
    setIsAddEditModalOpen(true);
  };

  const handleOpenView = (e: Empleado) => {
    setSelectedEmployee(e);
    setIsViewModalOpen(true);
  };

  const handleOpenBook = (e: Empleado) => {
    setSelectedBookEmployee(e);
    setIsBookModalOpen(true);
  };

  const handleEditProfileFromView = (e: Empleado) => {
    handleOpenAddEdit(e);
  };

  return (
    <div className="relative min-h-screen w-full font-inter p-4 md:p-8 space-y-8 bg-transparent animate-in fade-in duration-500">
      
      {/* ── HEADER ── */}
      <header className="flex flex-wrap justify-between items-start gap-4 pb-4 border-b border-slate-200">
        <div className="space-y-1">
          <h1 className="text-3xl font-black tracking-tighter uppercase text-[#004a99] leading-none">
            Gestión de Empleados
          </h1>
          <p className="text-sm text-slate-500 font-medium">
            Administración del personal — <span className="font-black text-[#0061bd]">Keneth David</span>
          </p>
        </div>
        <div className="text-right">
          <p className="text-3xl font-black text-[#004a99] leading-none tabular-nums">{formattedTime}</p>
          <p className="text-[11px] font-bold text-black mt-1 capitalize">{formattedDate}</p>
        </div>
      </header>

      <EmpleadosKpis employees={empleados} filteredEmployees={filteredEmployees} />

      {/* Main List */}
      <Card className="bg-white border border-slate-200 shadow-xl rounded-2xl overflow-hidden">
        <CardContent className="p-6 md:p-8 space-y-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-200 pb-4">
            <h2 className="text-xl font-bold text-slate-900 tracking-tight">Lista de Empleados</h2>
            <Button onClick={() => handleOpenAddEdit()} className="bg-[#bbf7d0] hover:bg-[#99f6b4] text-[#166534] font-semibold px-4 h-10 rounded-lg shadow-sm transition-all">
              <Plus className="w-4 h-4 mr-2" /> Agregar empleado
            </Button>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <SelectFilter placeholder="Tipo de Empleado" items={EMPLEADO_TIPOS} value={filterTipo} onChange={setFilterTipo} />
            <SelectFilter placeholder="Cargo" items={EMPLEADO_CARGOS} value={filterCargo} onChange={setFilterCargo} />
            <SelectFilter placeholder="Area" items={EMPLEADO_AREAS} value={filterArea} onChange={setFilterArea} />
            <SelectFilter placeholder="Estado" items={EMPLEADO_ESTADOS} value={filterEstado} onChange={setFilterEstado} />
            <span className="text-sm text-slate-600">Desde</span>
            <DatePicker date={dateDesde} setDate={setDateDesde} />
            <span className="text-sm text-slate-600">hasta</span>
            <DatePicker date={dateHasta} setDate={setDateHasta} />
            <Button onClick={resetFilters} variant="outline" className="text-slate-500 font-semibold text-xs px-4 h-9 rounded-md border-slate-200 hover:bg-slate-100 shadow-sm">
              <RotateCcw className="w-3.5 h-3.5 mr-1.5" /> Ver todos
            </Button>
          </div>

          <div className="relative group w-full">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
            <Input
              placeholder="Nombre(Empleado)"
              className="pl-9 h-9 w-full bg-white border-slate-200 text-sm focus:ring-1 focus:ring-blue-100 transition-all shadow-sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <EmpleadosTable 
            filteredEmployees={filteredEmployees}
            onEdit={handleOpenAddEdit}
            onView={handleOpenView}
            onBook={handleOpenBook}
            onDelete={deleteEmpleado}
          />
        </CardContent>
      </Card>

      <EmpleadoFormModal 
        employee={editingEmployee} 
        isOpen={isAddEditModalOpen} 
        onClose={setIsAddEditModalOpen} 
        isEditing={isEditing} 
      />

      <EmpleadoViewModal 
        employee={selectedEmployee} 
        isOpen={isViewModalOpen} 
        onClose={setIsViewModalOpen} 
        onEditProfile={handleEditProfileFromView} 
      />

      <EmpleadoLibretaModal 
        employee={selectedBookEmployee}
        isOpen={isBookModalOpen}
        onClose={setIsBookModalOpen}
        calendarDays={calendarDays}
        updateDayStatus={updateDayStatus}
      />
    </div>
  );
}

// Helpers locales para el contenedor
function SelectFilter({ placeholder, items, value, onChange }: { placeholder: string, items: string[], value: string, onChange: (val: string) => void }) {
  return (
    <Select value={value === "all" ? undefined : value} onValueChange={onChange}>
      <SelectTrigger className="h-9 w-[130px] bg-white border-slate-200 text-slate-700 text-xs shadow-sm">
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="all">Todos</SelectItem>
        {items.map(item => <SelectItem key={item} value={item.toLowerCase()}>{item}</SelectItem>)}
      </SelectContent>
    </Select>
  );
}

function DatePicker({ date, setDate }: { date: Date | undefined, setDate: (date: Date | undefined) => void }) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant={"outline"}
          className={cn(
            "w-[120px] justify-start text-left font-normal text-xs h-9 shadow-sm bg-white border-slate-200",
            !date && "text-muted-foreground"
          )}
        >
          {date ? format(date, "dd/MM/yyyy") : <span>Seleccionar date</span>}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0 border-none shadow-2xl rounded-xl overflow-hidden" align="start">
        <Calendar
          mode="single"
          selected={date}
          onSelect={setDate}
          initialFocus
          locale={es}
          className="bg-white text-slate-800"
        />
      </PopoverContent>
    </Popover>
  );
}