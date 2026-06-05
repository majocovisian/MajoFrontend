"use client";

import { useState, useEffect } from "react";
import { initialEmployeesData } from "@/mocks/empleados.mock";
import { UsersRound } from "lucide-react";
import { useClock } from "@/hooks/use-clock";
import { useSession } from "@/features/auth/hooks/useSession";

export function SupervisorEquipos() {
  const { getUser } = useSession();

  // 1. Un único estado para evitar el error de Next.js (Hydration)
  const [isMounted, setIsMounted] = useState(false);

  // Estados para la UI
  const [searchTerm, setSearchTerm] = useState("");
  const { formattedTime, formattedDate } = useClock();

  // 2. Solo le decimos a React que ya estamos en el navegador. ¡Cero cálculos aquí!
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      setIsMounted(true);
    }, 0);

    return () => clearTimeout(timeoutId);
  }, []);

  // Pantalla de carga mientras React se monta en el cliente
  if (!isMounted) {
    return (
      <div className="p-8 font-inter text-slate-500 text-sm">
        Cargando vista de supervisor...
      </div>
    );
  }

  // 3. ¡AQUÍ ESTÁ LA MAGIA! Calculamos el ID directamente, sin usar useState
  const currentUser = getUser();
  const supervisorId = currentUser?.id ? Number(currentUser.id) : null;

  // Pantalla de error si no encontró sesión
  if (!supervisorId) {
    return (
      <div className="p-8 font-inter text-rose-500 text-sm font-medium">
        Error: No se pudo identificar la sesión del supervisor.
      </div>
    );
  }

  // Buscamos la info del supervisor actual en los mocks
  const supervisor = initialEmployeesData.find(
    (emp) => emp.id === supervisorId,
  );

  // Buscamos a los empleados de SU equipo
  const miEquipoActivo = initialEmployeesData.filter(
    (emp) => emp.supervisorId === supervisorId && emp.status === "Activo",
  );

  const totalEmpleadosActivos = miEquipoActivo.length;

  const empleadosFiltrados = miEquipoActivo.filter((empleado) => {
    return `${empleado.name} ${empleado.apellidos}`
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
  });

  if (!supervisor) {
    return (
      <div className="p-8 font-inter text-rose-500 text-sm font-medium">
        Error: No se encontró información registrada para este supervisor.
      </div>
    );
  }

  return (
    <div className="relative min-h-screen w-full animate-in fade-in duration-500 space-y-4 bg-slate-50 p-4 font-inter dark:bg-[#0b0f19] md:p-6 xl:p-8">
      {/* HEADER DINÁMICO */}
      <header className="flex flex-col gap-4 rounded-lg border border-slate-200 bg-white px-6 py-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-4">
          <div className="flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-xl bg-[#004a99] text-white shadow-sm">
            <UsersRound size={26} strokeWidth={2.5} />
          </div>
          <div className="flex flex-col justify-center">
            <p className="text-[11px] font-bold uppercase tracking-widest text-[#0061bd]">
              Gestión operativa
            </p>
            <h1 className="text-2xl font-black uppercase leading-tight text-[#004a99] md:text-[28px]">
              Mi Equipo: {supervisor.equipoNombre || "Asignado"}
            </h1>
            <p className="text-[13px] font-medium text-slate-500">
              Supervisor {supervisor.name} {supervisor.apellidos} ·{" "}
              {totalEmpleadosActivos} integrantes activos
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between gap-6 md:justify-end">
          <div className="text-right">
            <p className="text-2xl font-black leading-none tracking-tight text-[#004a99] tabular-nums md:text-[28px]">
              {formattedTime}
            </p>
            <p className="mt-1 text-[13px] font-medium capitalize text-slate-500">
              {formattedDate}
            </p>
          </div>
        </div>
      </header>

      {/* Barra de Herramientas / Filtros */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between bg-white p-4 rounded-lg border border-slate-200 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
          <input
            type="text"
            placeholder="Buscar integrante por nombre..."
            className="w-full sm:max-w-xs rounded-md border border-slate-300 px-3 py-2 text-sm placeholder-slate-400 focus:border-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-400 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="text-xs text-slate-500 font-medium">
          Mostrando {empleadosFiltrados.length} de {totalEmpleadosActivos}{" "}
          resultados
        </div>
      </div>

      {/* Tabla de Empleados asignados */}
      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm text-slate-600 dark:text-slate-300">
            <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-700 border-b border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700">
              <tr>
                <th className="px-6 py-4">Colaborador</th>
                <th className="px-6 py-4">Código</th>
                <th className="px-6 py-4">Cargo / Rol</th>
                <th className="px-6 py-4">Área</th>
                <th className="px-6 py-4">Horario</th>
                <th className="px-6 py-4 text-center">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
              {empleadosFiltrados.length > 0 ? (
                empleadosFiltrados.map((empleado) => (
                  <tr
                    key={empleado.id}
                    className="hover:bg-slate-50/70 dark:hover:bg-slate-800/50 transition-colors"
                  >
                    <td className="px-6 py-4 font-medium text-slate-900 dark:text-slate-100">
                      {empleado.name} {empleado.apellidos}
                    </td>
                    <td className="px-6 py-4 text-slate-500 dark:text-slate-400 font-mono text-xs">
                      {empleado.codigoEmpleado}
                    </td>
                    <td className="px-6 py-4">{empleado.role}</td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                        {empleado.area}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-500 dark:text-slate-400 text-xs">
                      {empleado.horario}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20">
                        {empleado.status}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={6}
                    className="px-6 py-10 text-center text-slate-400"
                  >
                    No se encontraron miembros en tu equipo con ese nombre.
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
