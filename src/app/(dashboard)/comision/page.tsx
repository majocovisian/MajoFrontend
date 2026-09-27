"use client";


import { ComisionContainer } from "@/features/comision/components/ComisionContainer";
import { useLayoutSession } from "@/features/layout/hooks/useLayoutSession";
import { puedeVerComisiones } from "@/features/layout/hooks/useLayoutNavigation";

export default function ComisionPage() {
  const { role, user } = useLayoutSession();

  if (!puedeVerComisiones(role, user?.cargo)) {
    return (
      <div className="flex h-full items-center justify-center p-10">
        <div className="rounded-3xl border border-red-200 bg-red-50 p-8 text-center dark:border-red-500/30 dark:bg-red-950">
          <p className="text-xl font-black text-red-600 dark:text-red-400">
            Acceso restringido
          </p>
          <p className="mt-2 text-sm font-semibold text-red-500 dark:text-red-300">
            Esta vista es solo para asesores, supervisores y administradores.
          </p>
        </div>
      </div>
    );
  }
  return (
    <div className="relative min-h-full w-full bg-slate-50 dark:bg-background">
      <div className="absolute left-0 top-0 z-0 h-75 w-full bg-slate-50 dark:bg-background" />
      <div className="absolute left-0 top-75 z-0 h-full w-full bg-slate-50 dark:bg-background" />

      <ComisionContainer />
    </div>
  );
}
