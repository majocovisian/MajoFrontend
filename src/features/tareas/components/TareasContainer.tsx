"use client";
import { EtiquetaVendedorVodafone } from "@/components/shared/EtiquetaVendedorVodafone";
import * as React from "react";
import {
  ArrowLeft,
  CheckCircle2,
  CheckSquare,
  ClipboardList,
  Clock3,
  Eye,
  FilePlus2,
  Send,
  UsersRound,
  ArrowDownAZ,
  ArrowUpZA,
  Search,
  ChevronLeft,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useLayoutSession } from "@/features/layout/hooks/useLayoutSession";
import type { EstadoTarea, Tarea, TareaPersona } from "@/types/tarea.types";
import { useTareas } from "../hooks/useTareas";
import { TareaCard } from "./TareaCard";
import { TareaCancelModal } from "./TareaCancelModal";
import { TareaCompleteModal } from "./TareaCompleteModal";
import { TareaCreateModal } from "./TareaCreateModal";
import { TareaDeleteModal } from "./TareaDeleteModal";
import { TareaDetailsModal } from "./TareaDetailsModal";
import { TareaReviewModal } from "./TareaReviewModal";
import { TareaStatusTabs } from "./TareaStatusTabs";
import { Input } from "@/components/ui/input";
import { useSearchParams, useRouter } from "next/navigation";
import { BACKEND_URL } from "@/lib/config";
import { useFormularios } from "@/features/formularios-rrhh/hooks/useFormularios";
import { TablePagination } from "@/components/shared/TablePagination";

const DIRECTORIO_PAGE_SIZE = 6;

const filtros: Array<{ value: "Todas" | EstadoTarea; label: string }> = [
  { value: "Todas", label: "Todas" },
  { value: "Pendiente", label: "Pendientes" },
  { value: "En Progreso", label: "En progreso" },
  { value: "En Revisión", label: "En revisión" },
  { value: "Devuelta", label: "Devueltas" },
  { value: "Completada", label: "Completadas" },
  { value: "Cancelada", label: "Canceladas" },
];

function construirUrlFoto(urlFotoPerfil?: string | null): string | null {
  if (!urlFotoPerfil) return null;
  if (urlFotoPerfil.startsWith("http")) return urlFotoPerfil;
  return `${BACKEND_URL}${urlFotoPerfil}`;
}

function AvatarFoto({ url, nombre }: { url?: string | null; nombre: string }) {
  const [error, setError] = React.useState(false);
  const fotoUrl = construirUrlFoto(url);
  const inicial = nombre.charAt(0).toUpperCase();

  if (!fotoUrl || error) {
    return (
      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#004a99] text-sm font-bold text-white">
        {inicial}
      </div>
    );
  }

  return (
    <div className="h-10 w-10 overflow-hidden rounded-full bg-[#004a99]">
      <img
        src={fotoUrl}
        alt={nombre}
        className="h-full w-full object-cover"
        onError={() => setError(true)}
      />
    </div>
  );
}

export function TareasContainer() {
  const { role, user } = useLayoutSession();
  const {
    tareas,
    tareasVisibles,
    personas,
    personaActual,
    selectedTarea,
    editingTask,
    isCreateModalOpen,
    setIsCreateModalOpen,
    isEditModalOpen,
    setIsEditModalOpen,
    isSubmitModalOpen,
    setIsSubmitModalOpen,
    isReviewModalOpen,
    setIsReviewModalOpen,
    isDeleteModalOpen,
    setIsDeleteModalOpen,
    createTarea,
    editTarea,
    startTarea,
    submitTarea,
    approveTarea,
    returnTarea,
    cancelTarea,
    rehabilitarTarea,
    deleteTarea,
    openSubmit,
    openReview,
    openDelete,
    openEdit,
  } = useTareas(role, user?.id);

  const [activeFilter, setActiveFilter] = React.useState<"Todas" | EstadoTarea>(
    "Pendiente",
  );
  const [tareaACancelar, setTareaACancelar] = React.useState<Tarea | null>(
    null,
  );
  const [detailsTarea, setDetailsTarea] = React.useState<Tarea | null>(null);
  const [currentTime, setCurrentTime] = React.useState(() => new Date());

  const [mainTab, setMainTab] = React.useState<string>("equipo");
  const [teamSubTab, setTeamSubTab] = React.useState<"directorio" | "tareas">(
    "directorio",
  );
  const [adminSubTab, setAdminSubTab] = React.useState<"directorio" | "todos">(
    "directorio",
  );
  const [viewingEmployee, setViewingEmployee] =
    React.useState<TareaPersona | null>(null);

  React.useEffect(() => {
    const clock = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(clock);
  }, []);

  const equipoVisible = React.useMemo(() => {
    if (role === "supervisor") {
      return personas.filter((p) => String(p.id) !== String(personaActual.id));
    }
    if (role === "admin") {
      return personas.filter((p) => p.rol !== "admin");
    }
    return [];
  }, [role, personas, personaActual.id]);

  const [busquedaPersonal, setBusquedaPersonal] = React.useState("");
  const [ordenAZ, setOrdenAZ] = React.useState<"asc" | "desc">("asc");
  const [filtroTipo, setFiltroTipo] = React.useState("all");

  const normalizarTexto = (s: string) =>
    s
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");

  const directorio = React.useMemo(() => {
    if (role === "admin") return personas.filter((p) => p.rol !== "admin");
    if (role === "supervisor") return equipoVisible;
    return [];
  }, [role, personas, equipoVisible]);

  const { data: formularios } = useFormularios();
  const tiposEmpleado = React.useMemo(() => {
    const catalogo = (formularios?.["tipo-empleado"] ?? [])
      .filter((t) => t.activo !== false)
      .map((t) => t.name);
    const presentes = directorio.map((p) => p.tipoEmpleado).filter(Boolean);
    return Array.from(new Set([...catalogo, ...presentes] as string[])).sort(
      (a, b) => a.localeCompare(b, "es"),
    );
  }, [formularios, directorio]);

  const directorioFiltrado = React.useMemo(() => {
    const texto = normalizarTexto(busquedaPersonal.trim());
    const porTipo =
      filtroTipo === "all"
        ? directorio
        : directorio.filter((p) => p.tipoEmpleado === filtroTipo);
    const lista = texto
      ? porTipo.filter((p) => normalizarTexto(p.nombre).includes(texto))
      : [...porTipo];
    return lista.sort((a, b) =>
      ordenAZ === "asc"
        ? a.nombre.localeCompare(b.nombre, "es")
        : b.nombre.localeCompare(a.nombre, "es"),
    );
  }, [directorio, busquedaPersonal, ordenAZ, filtroTipo]);

  const [paginaDirectorio, setPaginaDirectorio] = React.useState(1);
  const totalPaginasDirectorio = Math.max(
    1,
    Math.ceil(directorioFiltrado.length / DIRECTORIO_PAGE_SIZE),
  );
  const paginaDirectorioActual = Math.min(
    paginaDirectorio,
    totalPaginasDirectorio,
  );
  const directorioPagina = directorioFiltrado.slice(
    (paginaDirectorioActual - 1) * DIRECTORIO_PAGE_SIZE,
    paginaDirectorioActual * DIRECTORIO_PAGE_SIZE,
  );

  React.useEffect(() => {
    setPaginaDirectorio(1);
  }, [busquedaPersonal, ordenAZ, filtroTipo]);

  const activeBoardTasks = React.useMemo(() => {
    if (role === "supervisor" || role === "admin") {
      if (viewingEmployee) {
        return tareas.filter(
          (tarea) => String(tarea.asignadoA?.id) === String(viewingEmployee.id)
        );
      }

      if (role === "supervisor") {
        if (mainTab === "equipo") {
          if (teamSubTab === "tareas") {
            const teamIds = equipoVisible.map((e) => String(e.id));

            return tareas.filter((tarea) => {
              const idAsignado = tarea.asignadoA?.id ? String(tarea.asignadoA.id) : null;
              const idCreador = tarea.idCreador ? String(tarea.idCreador) : null;
              const idUsuarioActual = String(personaActual.id);

              const asignadoEnEquipo = idAsignado !== null && teamIds.includes(idAsignado);
              const creadaPorSupervisor = idCreador === idUsuarioActual;
              const asignadaASupervisor = idAsignado === idUsuarioActual;

              return asignadoEnEquipo || creadaPorSupervisor || asignadaASupervisor;
            });
          }
          return [];
        }

        if (mainTab === "personal") {
          return tareas.filter(
            (tarea) => String(tarea.asignadoA?.id) === String(personaActual.id)
          );
        }
      }

      if (role === "admin") {
        if (adminSubTab === "todos") return tareas;
        return [];
      }
      return [];
    }

    return tareasVisibles;
  }, [
    role,
    mainTab,
    viewingEmployee,
    teamSubTab,
    adminSubTab,
    tareas,
    tareasVisibles,
    equipoVisible,
    personaActual.id,
  ]);
  const filteredTasks = React.useMemo(
    () =>
      activeFilter === "Todas"
        ? activeBoardTasks
        : activeBoardTasks.filter((tarea) => tarea.estado === activeFilter),
    [activeFilter, activeBoardTasks],
  );

  const kpis = React.useMemo(
    () => [
      {
        label: "Total visibles",
        value: activeBoardTasks.length,
        icon: ClipboardList,
        color: "text-[#004a99]",
      },
      {
        label: "Por revisar",
        value: activeBoardTasks.filter(
          (tarea) => tarea.estado === "En Revisión",
        ).length,
        icon: Send,
        color: "text-violet-600",
      },
      {
        label: "En curso",
        value: activeBoardTasks.filter((tarea) =>
          ["Pendiente", "En Progreso", "Devuelta"].includes(tarea.estado),
        ).length,
        icon: Clock3,
        color: "text-amber-600",
      },
      {
        label: "Completadas",
        value: activeBoardTasks.filter((tarea) => tarea.estado === "Completada")
          .length,
        icon: CheckCircle2,
        color: "text-emerald-600",
      },
    ],
    [activeBoardTasks],
  );

  const statusTabs = React.useMemo(
    () =>
      filtros.map((filtro) => ({
        ...filtro,
        count:
          filtro.value === "Todas"
            ? activeBoardTasks.length
            : activeBoardTasks.filter((tarea) => tarea.estado === filtro.value)
              .length,
      })),
    [activeBoardTasks],
  );

  const formattedTime = currentTime
    ?.toLocaleTimeString("es-PE", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    })
    .replace("a. m.", "AM")
    .replace("p. m.", "PM");

  const formattedDate = currentTime?.toLocaleDateString("es-PE", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const searchParams = useSearchParams();
  const router = useRouter();
  const bandejaParam = searchParams.get("bandeja");

  React.useEffect(() => {
    if (!bandejaParam) return;
    const emp = personas.find((p) => String(p.id) === bandejaParam);
    if (emp) setViewingEmployee(emp);
  }, [bandejaParam, personas]);

  const TableroDeTareas = (
    <div className="space-y-6 mt-4 animate-in fade-in duration-500">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        {kpis.map(({ label, value, icon: Icon, color }) => (
          <div
            key={label}
            className="flex min-h-28 items-center justify-between rounded-md border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"
          >
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                {label}
              </p>
              <p className="mt-1 text-3xl font-black text-slate-900 dark:text-white">
                {value}
              </p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-md bg-slate-50 dark:bg-slate-800">
              <Icon size={22} className={color} />
            </div>
          </div>
        ))}
      </div>

      <Tabs
        value={activeFilter}
        onValueChange={(value) =>
          setActiveFilter(value as "Todas" | EstadoTarea)
        }
        className="gap-4"
      >
        <TareaStatusTabs items={statusTabs} />
        {filtros.map((filtro) => (
          <TabsContent key={filtro.value} value={filtro.value} className="mt-0">
            {filteredTasks.length === 0 ? (
              <EmptyState />
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5 mt-4">
                {filteredTasks.map((tarea) => (
                  <TareaCard
                    key={tarea.id}
                    tarea={tarea}
                    role={role}
                    currentUserId={Number(personaActual.id)}
                    onStart={() => startTarea(tarea)}
                    onSubmit={() => openSubmit(tarea)}
                    onReview={() => openReview(tarea)}
                    onCancel={() => setTareaACancelar(tarea)}
                    onRehabilitate={() => rehabilitarTarea(tarea)}
                    onEdit={() => openEdit(tarea)}
                    onDelete={() => openDelete(tarea)}
                    onView={() => setDetailsTarea(tarea)}
                  />
                ))}
              </div>
            )}
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );

  return (
    <div className="relative min-h-screen w-full animate-in fade-in duration-500 space-y-6 bg-slate-50 p-4 font-inter dark:bg-[#0b0f19] md:p-6 xl:p-8">
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-md border border-slate-200 bg-white px-5 py-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex min-w-0 items-center gap-4">
          <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-md bg-[#004a99] text-white shadow-sm md:flex">
            <CheckSquare size={22} />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] font-black uppercase tracking-[0.22em] text-[#0061bd] dark:text-blue-300">
              Gestión operativa
            </p>
            <h1 className="mt-1 truncate text-2xl font-black uppercase leading-none text-[#004a99] md:text-3xl dark:text-white">
              Gestión de tareas
            </h1>
            <p className="mt-1 text-sm font-medium text-slate-500 dark:text-slate-300">
              {role === "admin"
                ? `Vista admin · ${tareas.length} tareas en seguimiento`
                : `Bandeja de ${personaActual.nombre} · flujo de entrega y revisión`}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {(role === "admin" || role === "supervisor") && (
            <Button
              className="rounded-md bg-[#004a99] font-black uppercase text-white hover:bg-[#0061bd]"
              onClick={() => setIsCreateModalOpen(true)}
            >
              <FilePlus2 size={16} />
              {role === "admin" ? "Crear tarea" : "Crear tarea"}
            </Button>
          )}
          <div className="text-right">
            <p
              suppressHydrationWarning
              className="text-2xl font-black leading-none text-[#004a99] tabular-nums md:text-3xl dark:text-white"
            >
              {formattedTime}
            </p>
            <p className="mt-1 text-[11px] font-bold capitalize text-slate-500 dark:text-slate-300">
              {formattedDate}
            </p>
          </div>
        </div>
      </header>

      {role === "supervisor" ? (
        <Tabs
          value={mainTab}
          onValueChange={(v) => {
            setMainTab(v);
            setViewingEmployee(null);
            setTeamSubTab("directorio");
          }}
          className="w-full"
        >
          <TabsList className="grid w-full max-w-[400px] grid-cols-2 bg-slate-200/50 dark:bg-slate-800/50">
            <TabsTrigger
              value="equipo"
              className="text-xs font-black uppercase tracking-wider data-[state=active]:bg-[#004a99] data-[state=active]:text-white"
            >
              Mi Equipo
            </TabsTrigger>
            <TabsTrigger
              value="personal"
              className="text-xs font-black uppercase tracking-wider data-[state=active]:bg-[#004a99] data-[state=active]:text-white"
            >
              Mis Tareas
            </TabsTrigger>
          </TabsList>

          <TabsContent value="equipo" className="mt-4">
            {!viewingEmployee ? (
              <Tabs
                value={teamSubTab}
                onValueChange={(v) =>
                  setTeamSubTab(v as "directorio" | "tareas")
                }
              >
                <div className="mb-4 flex items-center justify-between animate-in fade-in">
                  <TabsList className="bg-white border border-slate-200 shadow-sm dark:bg-slate-900 dark:border-slate-800">
                    <TabsTrigger
                      value="directorio"
                      className="text-[10px] font-black uppercase tracking-widest text-slate-500 data-[state=active]:text-[#004a99] data-[state=active]:bg-slate-50 dark:data-[state=active]:bg-slate-800"
                    >
                      Directorio
                    </TabsTrigger>
                    <TabsTrigger
                      value="tareas"
                      className="text-[10px] font-black uppercase tracking-widest text-slate-500 data-[state=active]:text-[#004a99] data-[state=active]:bg-slate-50 dark:data-[state=active]:bg-slate-800"
                    >
                      Todos
                    </TabsTrigger>
                  </TabsList>
                </div>

                <TabsContent value="directorio" className="mt-0">
                  <div className="rounded-md border border-slate-200 bg-white shadow-sm overflow-hidden dark:border-slate-800 dark:bg-slate-900">
                    <div className="border-b border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/50">
                      <h2 className="flex items-center gap-2 text-sm font-black uppercase text-slate-800 dark:text-slate-100">
                        <UsersRound size={16} className="text-[#004a99]" />
                        Directorio del Equipo
                      </h2>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                        Personal asignado al departamento de{" "}
                        {personaActual.departamento}
                      </p>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm text-slate-600 dark:text-slate-300">
                        <thead className="border-b border-slate-200 bg-slate-50 text-[10px] font-black uppercase tracking-widest text-slate-400 dark:border-slate-800 dark:bg-slate-950/50">
                          <tr>
                            <th className="p-4 w-16">Foto</th>
                            <th className="p-4">Nombre Completo</th>
                            <th className="p-4 text-right">Acciones</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                          {equipoVisible.map((miembro) => (
                            <tr
                              key={miembro.id}
                              className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                            >
                              <td className="p-4">
                                <AvatarFoto
                                  url={miembro.urlFotoPerfil}
                                  nombre={miembro.nombre}
                                />
                              </td>
                              <td className="p-4 font-bold text-slate-900 dark:text-white">
                                {miembro.nombre}
                                <EtiquetaVendedorVodafone id={miembro.id} />
                              </td>
                              <td className="p-4 text-right">
                                <Button
                                  size="sm"
                                  className="h-8 bg-[#004a99] text-[10px] font-black uppercase text-white hover:bg-[#0061bd]"
                                  onClick={() => setViewingEmployee(miembro)}
                                >
                                  <Eye size={14} className="mr-1.5" />
                                  Ver Bandeja
                                </Button>
                              </td>
                            </tr>
                          ))}
                          {equipoVisible.length === 0 && (
                            <tr>
                              <td colSpan={3} className="p-8 text-center">
                                <div className="flex flex-col items-center justify-center text-slate-400">
                                  <UsersRound
                                    size={32}
                                    className="mb-2 opacity-50"
                                  />
                                  <p>
                                    No hay empleados asignados a tu
                                    departamento.
                                  </p>
                                </div>
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="tareas" className="mt-0">
                  {TableroDeTareas}
                </TabsContent>
              </Tabs>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between rounded-md border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setViewingEmployee(null);
                      if (bandejaParam) router.replace("/tareas");
                    }}
                  >
                    <ChevronLeft size={14} /> Volver al directorio
                  </Button>
                  <div className="text-right">
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                      Viendo bandeja de
                    </p>
                    <p className="text-sm font-bold text-[#004a99] dark:text-blue-400">
                      {viewingEmployee.nombre}
                      <EtiquetaVendedorVodafone id={viewingEmployee.id} />
                    </p>
                  </div>
                </div>
                {TableroDeTareas}
              </div>
            )}
          </TabsContent>

          <TabsContent value="personal" className="mt-0">
            {TableroDeTareas}
          </TabsContent>
        </Tabs>
      ) : role === "admin" ? (
        !viewingEmployee ? (
          <Tabs
            value={adminSubTab}
            onValueChange={(v) => setAdminSubTab(v as "directorio" | "todos")}
          >
            <div className="mb-4 flex items-center justify-between animate-in fade-in">
              <TabsList className="bg-white border border-slate-200 shadow-sm dark:bg-slate-900 dark:border-slate-800">
                <TabsTrigger
                  value="directorio"
                  className="text-[10px] font-black uppercase tracking-widest text-slate-500 data-[state=active]:text-[#004a99] data-[state=active]:bg-slate-50 dark:data-[state=active]:bg-slate-800"
                >
                  Directorio
                </TabsTrigger>
                <TabsTrigger
                  value="todos"
                  className="text-[10px] font-black uppercase tracking-widest text-slate-500 data-[state=active]:text-[#004a99] data-[state=active]:bg-slate-50 dark:data-[state=active]:bg-slate-800"
                >
                  Todos
                </TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="directorio" className="mt-0">
              <div className="rounded-md border border-slate-200 bg-white shadow-sm overflow-hidden dark:border-slate-800 dark:bg-slate-900">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/50">
                  <div>
                    <h2 className="flex items-center gap-2 text-sm font-black uppercase text-slate-800 dark:text-slate-100">
                      <UsersRound size={16} className="text-[#004a99]" />
                      Directorio del personal
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      Personal a cargo del{" "}
                      {role === "admin" ? "administrador" : "supervisor"}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="relative">
                      <Search
                        size={14}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                      />
                      <Input
                        value={busquedaPersonal}
                        onChange={(e) => setBusquedaPersonal(e.target.value)}
                        placeholder="Buscar empleado..."
                        className="h-9 w-56 rounded-md pl-8 text-xs font-semibold"
                      />
                    </div>
                    <select
                      value={filtroTipo}
                      onChange={(e) => setFiltroTipo(e.target.value)}
                      aria-label="Filtrar por tipo de empleado"
                      className="h-9 cursor-pointer rounded-md border border-slate-200 bg-white px-2 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#0061bd] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                    >
                      <option value="all">Todos los tipos</option>
                      {tiposEmpleado.map((tipo) => (
                        <option key={tipo} value={tipo}>
                          {tipo}
                        </option>
                      ))}
                    </select>
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-9 gap-1.5 rounded-md text-[10px] font-black uppercase"
                      onClick={() =>
                        setOrdenAZ((o) => (o === "asc" ? "desc" : "asc"))
                      }
                      title="Cambiar orden alfabético"
                    >
                      {ordenAZ === "asc" ? (
                        <ArrowDownAZ size={14} />
                      ) : (
                        <ArrowUpZA size={14} />
                      )}
                      {ordenAZ === "asc" ? "A – Z" : "Z – A"}
                    </Button>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm text-slate-600 dark:text-slate-300">
                    <thead className="border-b border-slate-200 bg-slate-50 text-[10px] font-black uppercase tracking-widest text-slate-400 dark:border-slate-800 dark:bg-slate-950/50">
                      <tr>
                        <th className="p-4 w-16">Foto</th>
                        <th className="p-4">Nombre Completo</th>
                        <th className="p-4 text-right">Acciones</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {directorioPagina.map((miembro) => (
                        <tr
                          key={miembro.id}
                          className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                        >
                          <td className="p-4">
                            <AvatarFoto
                              url={miembro.urlFotoPerfil}
                              nombre={miembro.nombre}
                            />
                          </td>
                          <td className="p-4 font-bold text-slate-900 dark:text-white">
                            {miembro.nombre}
                            <EtiquetaVendedorVodafone id={miembro.id} />
                          </td>
                          <td className="p-4 text-right">
                            <Button
                              size="sm"
                              className="h-8 bg-[#004a99] text-[10px] font-black uppercase text-white hover:bg-[#0061bd]"
                              onClick={() => setViewingEmployee(miembro)}
                            >
                              <Eye size={14} className="mr-1.5" />
                              Ver Bandeja
                            </Button>
                          </td>
                        </tr>
                      ))}
                      {directorioFiltrado.length === 0 && (
                        <tr>
                          <td colSpan={3} className="p-8 text-center">
                            <div className="flex flex-col items-center justify-center text-slate-400">
                              <UsersRound
                                size={32}
                                className="mb-2 opacity-50"
                              />
                              <p>
                                {busquedaPersonal
                                  ? `Sin resultados para "${busquedaPersonal}".`
                                  : "No hay personal asignado."}
                              </p>
                            </div>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
                <TablePagination
                  currentPage={paginaDirectorioActual}
                  totalPages={totalPaginasDirectorio}
                  totalItems={directorioFiltrado.length}
                  pageSize={DIRECTORIO_PAGE_SIZE}
                  onPageChange={setPaginaDirectorio}
                />
              </div>
            </TabsContent>

            <TabsContent value="todos" className="mt-0">
              {TableroDeTareas}
            </TabsContent>
          </Tabs>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between rounded-md border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <Button
                variant="outline"
                size="sm"
                className="font-bold"
                onClick={() => setViewingEmployee(null)}
              >
                <ArrowLeft size={16} className="mr-2" />
                Volver al directorio
              </Button>
              <div className="text-right">
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                  Viendo bandeja de
                </p>
                <p className="text-sm font-bold text-[#004a99] dark:text-blue-400">
                  {viewingEmployee.nombre}
                  <EtiquetaVendedorVodafone id={viewingEmployee.id} />
                </p>
              </div>
            </div>
            {TableroDeTareas}
          </div>
        )
      ) : (
        TableroDeTareas
      )}

      <TareaCreateModal
        isOpen={isCreateModalOpen || isEditModalOpen}
        onClose={() => {
          setIsCreateModalOpen(false);
          setIsEditModalOpen(false);
        }}
        personas={
          role === "admin"
            ? personas.filter((p) => p.rol !== "admin")
            : role === "supervisor"
              ? personas.filter(
                (p) => p.rol === "empleado" || p.rol === "practicante",
              )
              : personas
        }
        asignadoFijo={viewingEmployee}
        editingTask={editingTask}
        onCreate={createTarea}
        onEdit={(id, data) => editTarea(id, data)}
      />
      <TareaCompleteModal
        isOpen={isSubmitModalOpen}
        onClose={() => setIsSubmitModalOpen(false)}
        tarea={selectedTarea}
        onConfirm={(comentario, archivo) =>
          selectedTarea && submitTarea(selectedTarea, comentario, archivo)
        }
      />
      <TareaReviewModal
        isOpen={isReviewModalOpen}
        onClose={() => setIsReviewModalOpen(false)}
        tarea={selectedTarea}
        onApprove={(comentario) =>
          selectedTarea && approveTarea(selectedTarea, comentario)
        }
        onReturn={(comentario) =>
          selectedTarea && returnTarea(selectedTarea, comentario)
        }
      />
      <TareaCancelModal
        isOpen={Boolean(tareaACancelar)}
        onClose={() => setTareaACancelar(null)}
        tarea={tareaACancelar}
        onConfirm={async () => {
          if (tareaACancelar) await cancelTarea(tareaACancelar);
          setTareaACancelar(null);
        }}
      />
      <TareaDeleteModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        tarea={selectedTarea}
        onConfirm={() => selectedTarea && deleteTarea(selectedTarea.id)}
      />
      <TareaDetailsModal
        isOpen={Boolean(detailsTarea)}
        onClose={() => setDetailsTarea(null)}
        tarea={detailsTarea}
      />
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex min-h-64 flex-col items-center justify-center rounded-md border border-dashed border-slate-200 bg-white text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <ClipboardList size={34} className="text-slate-300" />
      <p className="mt-3 text-sm font-black uppercase text-slate-500 dark:text-slate-400">
        Sin tareas en este estado
      </p>
      <p className="mt-1 text-xs font-semibold text-slate-400 dark:text-slate-500">
        Cambia de filtro o crea una nueva tarea.
      </p>
    </div>
  );
}