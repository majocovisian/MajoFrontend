"use client";
import * as React from "react";
import {
  ClipboardCheck,
  Plus,
  RotateCcw,
  Search,
  UserPlus,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DarkCard } from "@/components/ui/dark-card";
import { useClock } from "@/hooks/use-clock";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { cn } from "@/lib/utils";
import type { Empleado } from "@/types/empleado.types";
import { estadisticasService } from "@/features/estadisticas/services/estadisticasService";
import { libretaDesdeEstadisticas } from "../utils/libretaFromEstadisticas";
import type {
  DiaCalendarioMensual,
  MetricasCalendarioMensual,
} from "@/features/asistencia/services/asistenciaService";
import {
  EMPLEADO_TIPOS,
  EMPLEADO_CARGOS,
  EMPLEADO_ESTADOS,
} from "../constants/empleados.constants";
import { useEmpleados } from "../hooks/useEmpleados";
import { empleadosService } from "../services/empleadosService";
import { EmpleadosKpis } from "./EmpleadosKpis";
import { EmpleadosTable } from "./EmpleadosTable";
import { EmpleadoViewModal } from "./EmpleadoViewModal";
// ✅ El modal nuevo (register del login) reemplaza al EmpleadoFormModal viejo
import { EmpleadoSignupModal } from "./EmpleadoSignupModal";
import { EmpleadoLibretaModal } from "./EmpleadoLibretaModal";
import { RegistrationRequestsModal } from "./RegistrationRequestsModal";
import { useFormularios } from "@/features/formularios/hooks/useFormularios";
import type { EmpleadoFormType } from "../hooks/useEmpleadoForm";

export function AdminEmpleados() {
  const { data: formularios } = useFormularios();
  const {
    empleados,
    filteredEmployees,
    registrationCode,
    registrationRequests,
    searchTerm,
    setSearchTerm,
    filterTipo,
    setFilterTipo,
    filterCargo,
    setFilterCargo,
    filterEstado,
    setFilterEstado,
    dateDesde,
    setDateDesde,
    dateHasta,
    setDateHasta,
    resetFilters,
    deleteEmpleado,
    reactivateEmpleado, 
    addEmpleado,
    updateEmpleado,
    generateRegistrationCode,
    approveRegistrationRequest,
    rejectRegistrationRequest,
    removeRegistrationRequest,
  } = useEmpleados();

  const dynamicTiposEmpleado = React.useMemo(() => {
    if (formularios?.["tipo-empleado"]?.length) {
      return formularios["tipo-empleado"]
        .filter((t) => t.activo !== false)
        .map((t) => t.name);
    }
    const empRoles = Array.from(new Set(empleados.map((e) => e.role).filter(Boolean)));
    return empRoles.length ? empRoles : EMPLEADO_CARGOS;
  }, [formularios, empleados]);

  const { formattedTime, formattedDate } = useClock();

  const [isViewModalOpen, setIsViewModalOpen] = React.useState(false);
  const [selectedEmployee, setSelectedEmployee] =
    React.useState<Empleado | null>(null);
  const [isAddEditModalOpen, setIsAddEditModalOpen] = React.useState(false);
  const [isEditing, setIsEditing] = React.useState(false);
  const [editingEmployee, setEditingEmployee] = React.useState<Empleado | null>(
    null,
  );
  const [defaultEmployeeType, setDefaultEmployeeType] =
    React.useState<EmpleadoFormType>("normal");
  const [isRegistrationModalOpen, setIsRegistrationModalOpen] =
    React.useState(false);
  const [isBookModalOpen, setIsBookModalOpen] = React.useState(false);
  const [selectedBookEmployee, setSelectedBookEmployee] =
    React.useState<Empleado | null>(null);
  const hoy = new Date();
  const [libretaMes, setLibretaMes] = React.useState({
    anio: hoy.getFullYear(),
    mes: hoy.getMonth() + 1,
  });
  const [libretaDias, setLibretaDias] = React.useState<DiaCalendarioMensual[]>([]);
  const [libretaMetricas, setLibretaMetricas] =
    React.useState<MetricasCalendarioMensual | null>(null);
  const [libretaLoading, setLibretaLoading] = React.useState(false);

  React.useEffect(() => {
    if (!selectedBookEmployee) {
      setLibretaDias([]);
      setLibretaMetricas(null);
      return;
    }

    let activo = true;
    setLibretaLoading(true);
    estadisticasService
      .getResumen({
        anio: String(libretaMes.anio),
        mes: String(libretaMes.mes),
        empleadoId: String(selectedBookEmployee.id),
      })
      .then(({ data, kpis }) => {
        if (!activo) return;
        const libreta = libretaDesdeEstadisticas(
          libretaMes.anio,
          libretaMes.mes,
          data,
          kpis,
        );
        setLibretaDias(libreta.dias);
        setLibretaMetricas(libreta.metricas);
      })
      .catch((error) => {
        if (activo) {
          console.error("Error cargando calendario mensual del empleado:", error);
          setLibretaDias([]);
          setLibretaMetricas(null);
        }
      })
      .finally(() => {
        if (activo) setLibretaLoading(false);
      });

    return () => {
      activo = false;
    };
  }, [selectedBookEmployee, libretaMes]);

  const handlePrevMonth = () =>
    setLibretaMes((prev) => {
      const mes = prev.mes === 1 ? 12 : prev.mes - 1;
      const anio = prev.mes === 1 ? prev.anio - 1 : prev.anio;
      return { anio, mes };
    });

  const handleNextMonth = () =>
    setLibretaMes((prev) => {
      const mes = prev.mes === 12 ? 1 : prev.mes + 1;
      const anio = prev.mes === 12 ? prev.anio + 1 : prev.anio;
      return { anio, mes };
    });

  const handleOpenAddEdit = (
    e?: Empleado,
    defaultType: EmpleadoFormType = "normal",
  ) => {
    if (e) {
      setEditingEmployee(e);
      setIsEditing(true);
      setDefaultEmployeeType("normal");
    } else {
      setEditingEmployee(null);
      setIsEditing(false);
      setDefaultEmployeeType(defaultType);
    }
    setIsAddEditModalOpen(true);
  };

  const handleOpenView = (e: Empleado) => {
    setSelectedEmployee(e);
    setIsViewModalOpen(true);
  };

  const handleOpenBook = (e: Empleado) => {
    setSelectedBookEmployee(e);
    const now = new Date();
    setLibretaMes({ anio: now.getFullYear(), mes: now.getMonth() + 1 });
    setIsBookModalOpen(true);
  };

  const handleEditProfileFromView = (e: Empleado) => {
    handleOpenAddEdit(e);
  };

  return (
    <div className="relative h-auto w-full animate-in fade-in space-y-6 bg-transparent p-4 font-inter duration-500 md:p-8">
      {/* ── HEADER ── */}
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-md border border-slate-200 bg-white px-5 py-4 text-left shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex min-w-0 items-center gap-4 text-left">
          <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-md bg-[#004a99] text-white shadow-sm md:flex">
            <UserPlus size={22} />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] font-black uppercase tracking-[0.22em] text-[#0061bd] dark:text-blue-300">
              Gestión de talento
            </p>
            <h1 className="mt-1 truncate text-2xl font-black uppercase leading-none text-[#004a99] md:text-3xl dark:text-white">
              Gestión de empleados
            </h1>
            <p className="mt-1 text-sm font-medium text-slate-500 dark:text-slate-300">
              Controla altas directas, supervisores y auto-registros aprobados
              por administración.
            </p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-2xl font-black leading-none text-[#004a99] tabular-nums md:text-3xl dark:text-white">
            {formattedTime}
          </p>
          <p className="mt-1 text-[11px] font-bold capitalize text-slate-500 dark:text-slate-300">
            {formattedDate}
          </p>
        </div>
      </header>

      <EmpleadosKpis
        employees={empleados}
        filteredEmployees={filteredEmployees}
        pendingRequests={
          registrationRequests.filter(
            (request) => request.estado === "Pendiente",
          ).length
        }
      />

      <DarkCard
        title="Filtros de Búsqueda"
        subtitle="Filtra por rol, tipo de empleado y estado para encontrar al colaborador correcto."
      >
        <div className="flex flex-wrap items-end gap-4">
          <div className="grid flex-1 grid-cols-1 gap-4 md:grid-cols-4">
            <FilterSelect
              label="Rol"
              items={EMPLEADO_TIPOS}
              value={filterTipo}
              onChange={setFilterTipo}
            />
            <FilterSelect
              label="Tipo de empleado"
              items={dynamicTiposEmpleado}
              value={filterCargo}
              onChange={setFilterCargo}
            />
            <FilterSelect
              label="Estado"
              items={EMPLEADO_ESTADOS}
              value={filterEstado}
              onChange={setFilterEstado}
            />
            <div className="space-y-1.5">
              <label className="text-[10px] font-black uppercase text-slate-500 dark:text-slate-300">
                Nombre del empleado
              </label>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <Input
                  placeholder="Buscar empleado..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="h-10 w-full rounded-xl border-slate-200 bg-white pl-9 text-xs font-bold text-slate-900 shadow-sm focus:border-[#0061bd] focus:ring-[#0061bd]/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={resetFilters}
            className="flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-xl border border-slate-200 bg-white px-4 text-xs font-bold text-slate-600 shadow-sm hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <RotateCcw className="h-4 w-4" /> Limpiar filtros
          </button>
        </div>
      </DarkCard>

      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-6 py-5 dark:border-slate-800">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.28em] text-[#0061bd] dark:text-[#5C9DFF]">
              Gestión de talento
            </p>
            <h2 className="mt-1 text-xl font-black uppercase text-slate-900 dark:text-white">
              Lista de empleados
            </h2>
            <p className="mt-1 text-sm font-medium text-slate-500 dark:text-slate-400">
              Administra el estado y los datos de cada colaborador.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setIsRegistrationModalOpen(true)}
              className="relative flex h-10 items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-5 text-xs font-black uppercase text-amber-700 shadow-sm transition hover:bg-amber-100 dark:border-amber-800/50 dark:bg-amber-900/20 dark:text-amber-400 dark:hover:bg-amber-900/30"
            >
              <ClipboardCheck className="h-4 w-4" /> Solicitudes
              {registrationRequests.filter(
                (request) => request.estado === "Pendiente",
              ).length > 0 && (
                  <span className="ml-1 rounded-full bg-red-500 px-2 py-0.5 text-[10px] font-black text-white">
                    {
                      registrationRequests.filter(
                        (request) => request.estado === "Pendiente",
                      ).length
                    }
                  </span>
                )}
            </button>
            <button
              type="button"
              onClick={() => handleOpenAddEdit(undefined, "normal")}
              className="flex h-10 items-center gap-2 rounded-full bg-[#004a99] px-5 text-xs font-black uppercase text-white shadow-sm transition hover:bg-[#0061bd]"
            >
              <Plus className="h-4 w-4" /> Nuevo empleado
            </button>
          </div>
        </div>

        <EmpleadosTable
          filteredEmployees={filteredEmployees}
          onEdit={handleOpenAddEdit}
          onView={handleOpenView}
          onBook={handleOpenBook}
          onDelete={deleteEmpleado}
          onReactivate={reactivateEmpleado}
        />
      </div>

      {/* ✅ MODAL ÚNICO: crea (sin código, activo) y edita (pre-llenado, sin bloqueo) */}
      <EmpleadoSignupModal
        key={`${editingEmployee?.id ?? "nuevo"}-${defaultEmployeeType}-${isAddEditModalOpen ? "open" : "closed"}`}
        isOpen={isAddEditModalOpen}
        onClose={() => setIsAddEditModalOpen(false)}
        empleadoAEditar={editingEmployee}
        onSaved={(emp: Empleado) => {
          if (isEditing) updateEmpleado(emp);
          else addEmpleado(emp);
        }}
      />

      <RegistrationRequestsModal
        isOpen={isRegistrationModalOpen}
        onClose={setIsRegistrationModalOpen}
        code={registrationCode}
        requests={registrationRequests}
        onGenerate={generateRegistrationCode}
        onApprove={approveRegistrationRequest}
        onReject={rejectRegistrationRequest}
        onRemove={removeRegistrationRequest}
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
        dias={libretaDias}
        metricas={libretaMetricas}
        loading={libretaLoading}
        anio={libretaMes.anio}
        mes={libretaMes.mes}
        onPrevMonth={handlePrevMonth}
        onNextMonth={handleNextMonth}
      />
    </div>
  );
}

function FilterSelect({
  label,
  items,
  value,
  onChange,
}: {
  label: string;
  items: string[];
  value: string;
  onChange: (val: string) => void;
}) {
  return (
    <div className="space-y-1.5">
      <label className="text-[10px] font-black uppercase text-slate-500 dark:text-slate-300">
        {label}
      </label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="flex h-10 w-full items-center justify-between rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-900 shadow-sm focus:outline-none focus:ring-2 focus:ring-[#0061bd] dark:border-slate-700 dark:bg-slate-900 dark:text-white cursor-pointer"
      >
        <option value="all">Todos</option>
        {items.map((item) => (
          <option key={item} value={item.toLowerCase()}>
            {item}
          </option>
        ))}
      </select>
    </div>
  );
}

function DatePicker({
  date,
  setDate,
}: {
  date: Date | undefined;
  setDate: (date: Date | undefined) => void;
}) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant={"outline"}
            className={cn(
            "h-11 w-32 shrink-0 justify-start rounded-2xl border-slate-200 bg-white text-left text-sm font-semibold shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100",
            !date && "text-muted-foreground",
          )}
        >
          {date ? format(date, "dd/MM/yyyy") : <span>Seleccionar date</span>}
        </Button>
      </PopoverTrigger>
      <PopoverContent
          className="w-auto overflow-hidden rounded-xl border-none shadow-2xl"
        align="start"
      >
        <Calendar
          mode="single"
          selected={date}
          onSelect={setDate}
          initialFocus
          locale={es}
          className="bg-white text-slate-800 dark:bg-slate-900 dark:text-slate-100"
        />
      </PopoverContent>
    </Popover>
  );
}