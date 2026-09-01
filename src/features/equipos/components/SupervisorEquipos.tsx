// src/features/equipos/components/SupervisorEquipos.tsx
"use client";
import * as React from "react";
import { UsersRound, Search, Loader2, Info } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { useClock } from "@/hooks/use-clock";
import { useSession } from "@/features/auth/hooks/useSession";
import { equiposService } from "../services/equiposService";
import { useEquiposSocket } from "../hooks/useEquiposSocket";
import { getAvatarUrl, getInitials } from "@/lib/media";
import type {
  Equipo,
  GrupoFusionado,
  MiembroEquipoDetalle,
} from "@/types/equipo.types";

export function SupervisorEquipos() {
  const { getUser } = useSession();
  const { formattedTime, formattedDate } = useClock();

  const [equipoUnico, setEquipoUnico] = React.useState<Equipo | null>(null);
  const [grupoFusionado, setGrupoFusionado] =
    React.useState<GrupoFusionado | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const [searchTerm, setSearchTerm] = React.useState("");

  // Mapa para rastrear de qué equipo original viene cada empleado
  const [origenMap, setOrigenMap] = React.useState<Map<number, string>>(
    new Map(),
  );

  const currentUser = getUser();
  const supervisorId = currentUser?.id ? String(currentUser.id) : null;

  const fetchData = React.useCallback(
    async (silencioso = false) => {
      if (!supervisorId) return;
      try {
        if (!silencioso) setIsLoading(true);

        // Cargamos equipos y grupos en paralelo
        const [todosEquipos, todosGrupos] = await Promise.all([
          equiposService.getEquipos(),
          equiposService.getGruposFusionados(),
        ]);

        // 1. Buscar equipo único activo
        const miEquipo = todosEquipos.find(
          (eq) => eq.supervisor?.id === supervisorId && eq.estado === "Activo",
        );
        setEquipoUnico(miEquipo || null);

        // 2. Buscar si este supervisor pertenece a algún grupo fusionado
        const miGrupo = todosGrupos.find((g) =>
          g.supervisoresIds.includes(supervisorId),
        );
        setGrupoFusionado(miGrupo || null);

        // 3. Construir mapa de origen si hay grupo fusionado
        if (miGrupo) {
          const map = new Map<number, string>();
          miGrupo.equiposOriginales.forEach((eq) => {
            eq.empleadosIds?.forEach((empId) => {
              map.set(empId, eq.equipoNombre);
            });
          });
          setOrigenMap(map);
        } else {
          setOrigenMap(new Map());
        }
      } catch (error) {
        console.error("Error cargando datos del supervisor:", error);
      } finally {
        setIsLoading(false);
      }
    },
    [supervisorId],
  );

  React.useEffect(() => {
    fetchData(false);
  }, [fetchData]);

  // Actualización en tiempo real vía WebSockets
  useEquiposSocket(() => {
    fetchData(true);
  });

  // Lógica para obtener miembros combinados
  // NOTA: Como getGruposFusionados solo devuelve IDs, necesitamos cruzar con empleadosPool
  // o asumir que tenemos los detalles. Para esta vista, usaremos una estrategia híbrida.
  // Si tienes acceso a un endpoint de empleados por IDs, úsalo aquí.
  // Por ahora, simulamos la lista basándonos en lo que tenemos disponible en el hook useEquipos
  // o filtrando desde un pool global si estuviera disponible.

  // Para mantenerlo funcional sin romper tu arquitectura actual:
  // Asumimos que si hay grupo, mostramos placeholders o buscamos en un pool externo.
  // Dado que no veo 'empleadosPool' en este componente, te sugiero usar el hook useEquipos
  // o pasar los empleados como prop si vienen de un layout padre.

  // SOLUCIÓN INMEDIATA: Usaremos los miembros del equipo único si existe,
  // y si es grupo, necesitaremos fetchear los detalles de esos IDs.
  const [miembrosCombinados, setMiembrosCombinados] = React.useState<
    MiembroEquipoDetalle[]
  >([]);

  React.useEffect(() => {
    if (grupoFusionado) {
      // Fetchear detalles de empleados del grupo fusionado
      // OJO: Necesitas un endpoint como GET /empleados?ids=1,2,3 o similar
      // Como workaround temporal, si no tienes ese endpoint,
      // podrías usar getEmpleadosDisponibles y filtrar, aunque es ineficiente.
      const cargarDetallesGrupo = async () => {
        try {
          // Intento 1: Si tienes un endpoint bulk
          // const ids = grupoFusionado.empleadosIds.join(',');
          // const res = await api.get(`/empleados/bulk?ids=${ids}`);

          // Intento 2 (Fallback): Usar getEmpleadosDisponibles y filtrar (menos ideal pero funciona)
          const todosEmpleados = await equiposService.getEmpleadosDisponibles();
          const detalles = todosEmpleados.filter((e) =>
            grupoFusionado.empleadosIds?.includes(e.id),
          );
          setMiembrosCombinados(detalles);
        } catch (err) {
          console.error("Error cargando miembros del grupo", err);
          setMiembrosCombinados([]);
        }
      };
      cargarDetallesGrupo();
    } else if (equipoUnico) {
      setMiembrosCombinados(equipoUnico.miembros || []);
    } else {
      setMiembrosCombinados([]);
    }
  }, [grupoFusionado, equipoUnico]);

  const empleadosFiltrados = miembrosCombinados.filter((m) =>
    m.nombre.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  const asistencia = grupoFusionado
    ? 0 // TODO: Calcular asistencia combinada
    : (equipoUnico?.asistencia ?? 0);

  const nombreMostrar = grupoFusionado
    ? grupoFusionado.nombre
    : equipoUnico?.nombre;

  const totalIntegrantes = grupoFusionado
    ? grupoFusionado.empleadosIds?.length || 0
    : miembrosCombinados.length;

  if (isLoading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-10 w-10 animate-spin text-[#004a99] dark:text-sky-400" />
          <p className="text-sm font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">
            Cargando tu equipo...
          </p>
        </div>
      </div>
    );
  }

  if (!supervisorId) {
    return (
      <div className="p-8 text-sm font-medium text-rose-500 dark:text-rose-400">
        Error: No se pudo identificar la sesión del supervisor.
      </div>
    );
  }

  if (!equipoUnico && !grupoFusionado) {
    return (
      <div className="flex h-[60vh] flex-col items-center justify-center gap-4">
        <UsersRound size={48} className="text-slate-300 dark:text-slate-600" />
        <p className="text-sm font-bold uppercase text-slate-500 dark:text-slate-400">
          No tienes un equipo asignado
        </p>
        <p className="text-xs text-slate-400 dark:text-slate-500">
          Contacta al administrador para que te asigne un equipo.
        </p>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen w-full animate-in fade-in duration-500 space-y-4 bg-slate-50 p-4 font-inter dark:bg-[#0b0f19] md:p-6 xl:p-8">
      {/* HEADER */}
      <header className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white px-6 py-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-4">
          <div className="flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-xl bg-[#004a99] text-white shadow-md dark:bg-sky-600">
            <UsersRound size={26} strokeWidth={2.5} />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#0061bd] dark:text-sky-400">
              Gestión operativa
            </p>
            <h1 className="text-2xl font-black uppercase leading-tight text-[#004a99] dark:text-white md:text-[28px]">
              Mi Equipo: {nombreMostrar}
            </h1>
            <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
              Supervisor {currentUser?.nombres || "Sin Asignar"} ·{" "}
              {totalIntegrantes} integrantes
            </p>
          </div>
        </div>
        <div className="flex items-center justify-end gap-6">
          <div className="flex gap-3">
            <MiniKpi label="Empleados" value={totalIntegrantes} />
            <MiniKpi label="Asistencia" value={`${asistencia}%`} />
          </div>
          <div className="text-right">
            <p
              suppressHydrationWarning
              className="text-2xl font-black leading-none tracking-tight tabular-nums text-[#004a99] dark:text-white md:text-[28px]"
            >
              {formattedTime}
            </p>
            <p
              suppressHydrationWarning
              className="mt-1 text-sm font-medium capitalize text-slate-500 dark:text-slate-400"
            >
              {formattedDate}
            </p>
          </div>
        </div>
      </header>

      {/* OBJETIVO (Solo si es equipo único) */}
      {!grupoFusionado && equipoUnico?.objetivo && (
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">
            Objetivo operativo
          </p>
          <p className="mt-1 text-sm font-semibold text-slate-700 dark:text-slate-200">
            {equipoUnico.objetivo}
          </p>
        </div>
      )}

      {/* BARRA DE BÚSQUEDA Y KPI */}
      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
            <Input
              type="text"
              placeholder="Buscar empleado por nombre..."
              className="h-10 rounded-lg pl-9 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:placeholder:text-slate-500"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
            Mostrando {empleadosFiltrados.length} de {totalIntegrantes}{" "}
            resultados
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">
              Asistencia del mes
            </span>
            <span className="text-base font-black text-[#004a99] dark:text-sky-400">
              {asistencia}%
            </span>
          </div>
          <Progress
            value={asistencia}
            className="h-2.5 bg-slate-100 dark:bg-slate-800"
            indicatorClassName="bg-[#004a99] dark:bg-sky-600"
          />
          <p className="mt-2 flex items-start gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <Info size={12} className="mt-0.5 shrink-0" />
            <span>Asistencias puntuales vs días laborables esperados.</span>
          </p>
        </div>
      </div>

      {/* TABLA DE EMPLEADOS CORREGIDA */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm text-slate-700 dark:text-slate-200">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-black uppercase tracking-wider text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
              <tr>
                <th className="px-6 py-4">Empleado</th>
                <th className="px-6 py-4">Tipo de Empleado</th>
                <th className="px-6 py-4">Equipo Origen</th>
                <th className="px-6 py-4 text-center">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
              {empleadosFiltrados.length > 0 ? (
                empleadosFiltrados.map((miembro) => {
                  const origen =
                    origenMap.get(miembro.id) || equipoUnico?.nombre || "";
                  return (
                    <tr
                      key={miembro.id}
                      className="transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <Avatar className="h-9 w-9 shrink-0 border border-slate-200 dark:border-slate-700">
                            <AvatarImage
                              src={getAvatarUrl(miembro.avatar) ?? undefined}
                              alt={miembro.nombre}
                            />
                            <AvatarFallback className="bg-[#004a99] text-xs font-black text-white dark:bg-sky-600">
                              {getInitials(miembro.nombre)}
                            </AvatarFallback>
                          </Avatar>
                          <span className="text-sm font-bold text-slate-900 dark:text-white">
                            {miembro.nombre}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm font-medium text-slate-600 dark:text-slate-300">
                        {miembro.tipoEmpleado || miembro.puesto || "-"}
                      </td>
                      <td className="px-6 py-4">
                        {origen && (
                          <span className="inline-flex items-center rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-bold text-amber-700 dark:border-amber-400/30 dark:bg-amber-400/10 dark:text-amber-300">
                            {origen}
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span
                          className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-bold ${
                            miembro.estado === "Activo"
                              ? "border-emerald-500 bg-emerald-500/20 text-emerald-700 dark:border-emerald-400 dark:bg-emerald-500/20 dark:text-emerald-300"
                              : "border-slate-500 bg-slate-500/20 text-slate-700 dark:border-slate-400 dark:bg-slate-500/20 dark:text-slate-300"
                          }`}
                        >
                          {miembro.estado}
                        </span>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td
                    colSpan={4}
                    className="px-6 py-10 text-center text-sm text-slate-400 dark:text-slate-500"
                  >
                    {searchTerm
                      ? "No se encontraron empleados."
                      : "No hay empleados asignados."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function MiniKpi({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-2 text-center dark:border-slate-700 dark:bg-slate-800">
      <p className="text-lg font-black text-[#004a99] dark:text-sky-400">
        {value}
      </p>
      <p className="text-xs font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">
        {label}
      </p>
    </div>
  );
}