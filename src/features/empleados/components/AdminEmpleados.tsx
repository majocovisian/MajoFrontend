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
import { useClock } from "@/hooks/use-clock";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import { asistenciaService } from "@/features/asistencia/services/asistenciaService";
import type {
  DiaCalendarioMensual,
  MetricasCalendarioMensual,
  ActividadRecienteItem,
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
  const [libretaActividad, setLibretaActividad] = React.useState<
    ActividadRecienteItem[]
  >([]);
  const [libretaLoading, setLibretaLoading] = React.useState(false);

  React.useEffect(() => {
    if (!selectedBookEmployee) {
      setLibretaDias([]);
      setLibretaMetricas(null);
      setLibretaActividad([]);
      return;
    }

    let activo = true;
    setLibretaLoading(true);
    asistenciaService
      .obtenerCalendarioMensual(
        String(selectedBookEmployee.id),
        libretaMes.anio,
        libretaMes.mes,
      )
      .then((data) => {
        if (!activo) return;
        setLibretaDias(data.dias);
        setLibretaMetricas(data.metricas);
        setLibretaActividad(data.actividadReciente);
      })
      .catch((error) => {
        if (activo) {
          console.error("Error cargando calendario mensual del empleado:", error);
          setLibretaDias([]);
          setLibretaMetricas(null);
          setLibretaActividad([]);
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
    <div className="relative min-h-screen w-full animate-in fade-in duration-500 space-y-6 bg-slate-50 p-4 font-inter dark:bg-transparent dark:text-slate-200 md:p-6 xl:p-8">
      {/* ── HEADER ── */}
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-md border border-slate-200 bg-white px-5 py-4 text-left shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex min-w-0 items-center gap-4 text-left">
          <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-md bg-[#004a99] text-white shadow-sm md:flex">
            <UserPlus size={22} />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] font-black uppercase tracking-[0.22em] text-[#0061bd]">
              Gestión de talento
            </p>
            <h1 className="mt-1 truncate text-2xl font-black uppercase leading-none text-[#004a99] md:text-3xl">
              Gestión de empleados
            </h1>
            <p className="mt-1 text-sm font-medium text-slate-500">
              Controla altas directas, supervisores y auto-registros aprobados
              por administración.
            </p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-2xl font-black leading-none text-[#004a99] tabular-nums md:text-3xl">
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

      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-900">
        <div className="flex flex-col gap-4 border-b border-slate-200 pb-4 dark:border-slate-700 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
              Lista de empleados
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Filtra por rol, tipo de empleado y estado para encontrar al colaborador
              correcto.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              onClick={() => setIsRegistrationModalOpen(true)}
              variant="outline"
              className="relative rounded-full border-amber-200 bg-amber-50 px-5 py-3 text-sm font-black uppercase text-amber-700 shadow-sm transition hover:bg-amber-100"
            >
              <ClipboardCheck className="mr-2 h-4 w-4" /> Solicitudes
              {registrationRequests.filter(
                (request) => request.estado === "Pendiente",
              ).length > 0 && (
                  <span className="ml-2 rounded-full bg-red-500 px-2 py-0.5 text-[10px] font-black text-white">
                    {
                      registrationRequests.filter(
                        (request) => request.estado === "Pendiente",
                      ).length
                    }
                  </span>
                )}
            </Button>
            <Button
              onClick={() => handleOpenAddEdit(undefined, "normal")}
              className="rounded-full bg-[#004a99] px-5 py-3 text-sm font-black uppercase text-white shadow-md transition hover:bg-[#0056b3]"
            >
              <Plus className="mr-2 h-4 w-4" /> Nuevo empleado
            </Button>
          </div>
        </div>

        <div className="mt-6 space-y-4">
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            <SelectFilter
              placeholder="Rol"
              items={EMPLEADO_TIPOS}
              value={filterTipo}
              onChange={setFilterTipo}
            />
            <SelectFilter
              placeholder="Tipo de empleado"
              items={dynamicTiposEmpleado}
              value={filterCargo}
              onChange={setFilterCargo}
            />
            <SelectFilter
              placeholder="Estado"
              items={EMPLEADO_ESTADOS}
              value={filterEstado}
              onChange={setFilterEstado}
            />
          </div>
          <div className="grid items-stretch gap-4 xl:grid-cols-[minmax(0,1fr)_auto_minmax(280px,320px)]">
            <div className="flex min-h-20 min-w-0 flex-nowrap items-center gap-3 overflow-x-auto rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
              <span className="font-bold uppercase tracking-[0.2em] text-slate-500">
                Rango
              </span>
              <span>Desde</span>
              <DatePicker date={dateDesde} setDate={setDateDesde} />
              <span>hasta</span>
              <DatePicker date={dateHasta} setDate={setDateHasta} />
            </div>
            <Button
              onClick={resetFilters}
              variant="outline"
              className="h-11 self-center rounded-full border-slate-200 bg-white px-5 text-sm font-semibold text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
            >
              <RotateCcw className="mr-2 h-4 w-4" /> Limpiar filtros
            </Button>
            <div className="min-h-20 rounded-3xl border border-slate-200 bg-slate-50 p-4 shadow-sm dark:border-slate-700 dark:bg-slate-800">
              <p className="text-[10px] font-black uppercase tracking-[0.28em] text-slate-400">
                Buscar empleado
              </p>
              <div className="relative mt-3">
                <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <Input
                  placeholder="Nombre del empleado"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="h-11 w-full rounded-3xl border border-slate-200 bg-white pl-10 text-sm text-slate-700 focus:border-blue-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6">
          <EmpleadosTable
            filteredEmployees={filteredEmployees}
            onEdit={handleOpenAddEdit}
            onView={handleOpenView}
            onBook={handleOpenBook}
            onDelete={deleteEmpleado}
            onReactivate={reactivateEmpleado} 
          />
        </div>
      </section>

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
        actividadReciente={libretaActividad}
        loading={libretaLoading}
        anio={libretaMes.anio}
        mes={libretaMes.mes}
        onPrevMonth={handlePrevMonth}
        onNextMonth={handleNextMonth}
      />
    </div>
  );
}

function SelectFilter({
  placeholder,
  items,
  value,
  onChange,
}: {
  placeholder: string;
  items: string[];
  value: string;
  onChange: (val: string) => void;
}) {
  return (
    <Select
      value={value === "all" ? undefined : value}
      onValueChange={onChange}
    >
      <SelectTrigger className="h-11 w-full rounded-2xl border-slate-200 bg-white text-sm font-semibold text-slate-700 shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="all">Todos</SelectItem>
        {items.map((item) => (
          <SelectItem key={item} value={item.toLowerCase()}>
            {item}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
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